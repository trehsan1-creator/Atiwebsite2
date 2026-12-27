/**
 * AtiFarzam CMS API Server
 * - Built-in SQLite store (`node:sqlite` DatabaseSync, WAL mode) at DATA_DIR/cms.db
 * - Zero hardcoded default passwords: on any fresh server (0 users), a one-time
 *   BOOTSTRAP_SETUP_KEY (from env or auto-generated cryptographically once at startup)
 *   is required to create the primary admin account via /api/auth/setup.
 * - scrypt password & setup-key hashing, timingSafeEqual verification, opaque sessions (7 days)
 * - Roles: admin (full), editor (content + media + messages; no users/global settings)
 * - Media uploads saved to UPLOAD_DIR and served at /uploads/*
 * - Serves built SPA from dist/ when present
 */
import express from 'express';
import * as Sentry from '@sentry/node';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const DB_FILE = path.join(DATA_DIR, 'cms.db');
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(ROOT, 'public', 'uploads'));
const DEFAULT_CONTENT_FILE = path.join(ROOT, 'shared', 'default-content.json');
const DIST_DIR = path.join(ROOT, 'dist');

const IS_PROD = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || (IS_PROD ? '0.0.0.0' : '127.0.0.1');
const SESSION_COOKIE_NAME = 'atifarzam_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const SETUP_MAX_ATTEMPTS = 6;
const SETUP_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_IP_MAX_ATTEMPTS = 20;
const LOGIN_ACCOUNT_MAX_ATTEMPTS = 8;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MESSAGES_MAX_PER_WINDOW = 10;
const MESSAGES_WINDOW_MS = 10 * 60 * 1000;
const MEDIA_MAX_PER_WINDOW = 30;
const MEDIA_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_KEYS = 10000;
const FORCE_SECURE_COOKIE = process.env.FORCE_SECURE_COOKIE === 'true';

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const defaultContent = () => JSON.parse(fs.readFileSync(DEFAULT_CONTENT_FILE, 'utf8'));

/* ------------------------------------------------------------------ */
/* Crypto helpers                                                     */
/* ------------------------------------------------------------------ */

function hashSecret(secret, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(secret), salt, 64).toString('hex');
  return { salt, hash };
}

function verifySecret(secret, salt, expectedHash) {
  try {
    if (!salt || !expectedHash) return false;
    const { hash } = hashSecret(secret, salt);
    const a = Buffer.from(hash, 'hex');
    const b = Buffer.from(expectedHash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function verifyPassword(password, user) {
  return verifySecret(password, user.passwordSalt, user.passwordHash);
}

/* ------------------------------------------------------------------ */
/* SQLite Store (`node:sqlite` DatabaseSync)                          */
/* ------------------------------------------------------------------ */

let sqlite = null;

function initDb() {
  sqlite = new DatabaseSync(DB_FILE);
  sqlite.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS content (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL CHECK (role IN ('admin', 'editor')),
      active INTEGER NOT NULL DEFAULT 1,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      url TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      alt TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      uploaded_by TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      name TEXT NOT NULL,
      org TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      meta_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity (
      id TEXT PRIMARY KEY,
      at TEXT NOT NULL,
      user_id TEXT,
      user_name TEXT NOT NULL,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_exp ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_activity_at ON activity(at DESC);
    CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_media_created ON media(created_at DESC);
  `);

  const nowIso = new Date().toISOString();

  // Seed default content if missing (never seeds default users/passwords!)
  const hasContent = sqlite.prepare('SELECT id FROM content WHERE id = 1').get();
  if (!hasContent) {
    sqlite.prepare('INSERT INTO content (id, json, updated_at) VALUES (1, ?, ?)').run(
      JSON.stringify(defaultContent()),
      nowIso
    );
  }

  if (!getMeta('createdAt')) setMeta('createdAt', nowIso);
  if (!getMeta('updatedAt')) setMeta('updatedAt', nowIso);
  if (!getMeta('version')) setMeta('version', '2');

  ensureSetupKeyIfNeeded();
}

function getMeta(key) {
  const row = sqlite.prepare('SELECT value FROM meta WHERE key = ?').get(key);
  return row ? row.value : null;
}

function setMeta(key, value) {
  sqlite.prepare(
    'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).run(key, String(value));
}

function deleteMeta(key) {
  sqlite.prepare('DELETE FROM meta WHERE key = ?').run(key);
}

function touchUpdatedAt() {
  const iso = new Date().toISOString();
  setMeta('updatedAt', iso);
  return iso;
}

function userCount() {
  const row = sqlite.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  return Number(row?.cnt || 0);
}

function needsSetup() {
  return userCount() === 0;
}

function ensureSetupKeyIfNeeded() {
  if (!needsSetup()) {
    deleteMeta('setupKeyHash');
    deleteMeta('setupKeySalt');
    return;
  }

  const envKey = String(process.env.BOOTSTRAP_SETUP_KEY || '').trim();
  if (envKey) {
    if (envKey.length < 12) {
      console.warn('[cms] WARNING: BOOTSTRAP_SETUP_KEY should be at least 12 characters long.');
    }
    const { salt, hash } = hashSecret(envKey);
    setMeta('setupKeySalt', salt);
    setMeta('setupKeyHash', hash);
    setMeta('setupKeySource', 'env');
    console.log('[cms] Fresh database detected. First-run setup is armed with BOOTSTRAP_SETUP_KEY from environment.');
    return;
  }

  // If no env key provided and no hash saved yet, generate a strong random one-time key once
  if (!getMeta('setupKeyHash') || !getMeta('setupKeySalt')) {
    const generated = crypto.randomBytes(24).toString('base64url');
    const { salt, hash } = hashSecret(generated);
    setMeta('setupKeySalt', salt);
    setMeta('setupKeyHash', hash);
    setMeta('setupKeySource', 'generated');
    console.log('');
    console.log('==============================================================');
    console.log('[cms] FRESH SERVER / EMPTY DATABASE DETECTED');
    console.log('[cms] Open /admin and enter this ONE-TIME setup key:');
    console.log(`      ${generated}`);
    console.log('[cms] (Or set BOOTSTRAP_SETUP_KEY in your environment / .env)');
    console.log('==============================================================');
    console.log('');
  } else {
    console.log('[cms] Fresh database detected. Waiting for one-time setup key on /admin.');
  }
}

function verifySetupKey(candidate) {
  if (!needsSetup()) return false;
  const trimmed = String(candidate || '').trim();
  if (!trimmed) return false;
  const salt = getMeta('setupKeySalt');
  const hash = getMeta('setupKeyHash');
  return verifySecret(trimmed, salt, hash);
}

/* ---------------- bounded in-memory rate limiters ----------------- */

function createRateLimiter({ max, windowMs, maxKeys = RATE_LIMIT_MAX_KEYS }) {
  const buckets = new Map();

  const prune = (now) => {
    for (const [k, v] of buckets) {
      if (now - v.windowStart > windowMs) buckets.delete(k);
    }
    if (buckets.size >= maxKeys) {
      const oldest = buckets.keys().next().value;
      if (oldest !== undefined) buckets.delete(oldest);
    }
  };

  return {
    check(key) {
      const now = Date.now();
      const entry = buckets.get(key);
      if (!entry || now - entry.windowStart > windowMs) {
        return { allowed: true };
      }
      if (entry.count >= max) {
        return {
          allowed: false,
          retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - entry.windowStart)) / 1000)),
        };
      }
      return { allowed: true };
    },
    hit(key) {
      const now = Date.now();
      const entry = buckets.get(key);
      if (!entry || now - entry.windowStart > windowMs) {
        if (buckets.size >= maxKeys) prune(now);
        buckets.set(key, { windowStart: now, count: 1 });
        return 1;
      }
      entry.count += 1;
      return entry.count;
    },
    clear(key) {
      buckets.delete(key);
    },
  };
}

const setupLimiter = createRateLimiter({ max: SETUP_MAX_ATTEMPTS, windowMs: SETUP_WINDOW_MS });
const loginIpLimiter = createRateLimiter({ max: LOGIN_IP_MAX_ATTEMPTS, windowMs: LOGIN_WINDOW_MS });
const loginAccountLimiter = createRateLimiter({ max: LOGIN_ACCOUNT_MAX_ATTEMPTS, windowMs: LOGIN_WINDOW_MS });
const messagesLimiter = createRateLimiter({ max: MESSAGES_MAX_PER_WINDOW, windowMs: MESSAGES_WINDOW_MS });
const mediaLimiter = createRateLimiter({ max: MEDIA_MAX_PER_WINDOW, windowMs: MEDIA_WINDOW_MS });

function clientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || 'unknown');
}

function checkSetupRateLimit(ip) {
  return setupLimiter.check(ip);
}
function recordSetupFailure(ip) {
  setupLimiter.hit(ip);
}
function clearSetupFailures(ip) {
  setupLimiter.clear(ip);
}

/* ---------------- cookies & request origin helpers ---------------- */

function parseCookies(header) {
  const out = {};
  if (!header || typeof header !== 'string') return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function isRequestSecure(req) {
  if (FORCE_SECURE_COOKIE) return true;
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https';
}

function setSessionCookie(req, res, token) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isRequestSecure(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (isRequestSecure(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function isSameOriginOrAllowed(req, allowedOrigin) {
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const candidate = origin || referer;
  if (!candidate) return true; // Non-browser clients without Origin/Referer
  try {
    const parsed = new URL(String(candidate));
    if (allowedOrigin && parsed.origin === allowedOrigin) return true;
    const host = String(req.headers.host || '').trim().toLowerCase();
    return Boolean(host) && parsed.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

/* ---------------- upload validation helpers ----------------------- */

function isValidMagicBytes(ext, buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return false;
  if (ext === 'png') {
    return buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (ext === 'jpg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === 'gif') {
    const sig = buffer.subarray(0, 6).toString('ascii');
    return sig === 'GIF87a' || sig === 'GIF89a';
  }
  if (ext === 'webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (ext === 'pdf') {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === 'ico') {
    return buffer.length >= 4 && buffer[0] === 0x00 && buffer[1] === 0x00 && (buffer[2] === 0x01 || buffer[2] === 0x02) && buffer[3] === 0x00;
  }
  if (ext === 'avif') {
    return buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  return true;
}

const DANGEROUS_SVG_RE =
  /<\s*script\b|<\s*foreignobject\b|<\s*iframe\b|<\s*embed\b|<\s*object\b|\bon[a-z]+\s*=|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html/i;

function isSafeSvg(buffer) {
  const text = buffer.toString('utf8');
  if (!/<\s*svg\b/i.test(text)) return false;
  return !DANGEROUS_SVG_RE.test(text);
}

/* ---------------- row mappers ------------------------------------- */

function rowToUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    active: row.active !== 0,
    passwordSalt: row.password_salt,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at || null,
  };
}

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  active: u.active !== false,
  createdAt: u.createdAt,
  lastLoginAt: u.lastLoginAt || null,
});

function rowToMedia(row) {
  return {
    id: row.id,
    filename: row.filename,
    originalName: row.original_name,
    url: row.url,
    mime: row.mime,
    size: row.size,
    alt: row.alt,
    createdAt: row.created_at,
    uploadedBy: row.uploaded_by,
  };
}

function rowToMessage(row) {
  let meta = {};
  try {
    meta = JSON.parse(row.meta_json || '{}');
  } catch {
    meta = {};
  }
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    name: row.name,
    org: row.org,
    phone: row.phone,
    email: row.email,
    message: row.message,
    note: row.note || '',
    meta,
    createdAt: row.created_at,
  };
}

function getContent() {
  const row = sqlite.prepare('SELECT json, updated_at FROM content WHERE id = 1').get();
  if (!row) return { content: defaultContent(), updatedAt: getMeta('updatedAt') || new Date().toISOString() };
  return { content: JSON.parse(row.json), updatedAt: row.updated_at };
}

function createUser({ name, email, role = 'editor', password, active = true }) {
  const { salt, hash } = hashSecret(password);
  const user = {
    id: 'u_' + crypto.randomBytes(5).toString('hex'),
    name: String(name).trim().slice(0, 120),
    email: String(email).toLowerCase().trim(),
    role: role === 'admin' ? 'admin' : 'editor',
    active: active !== false,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };
  sqlite
    .prepare(
      `INSERT INTO users (id, name, email, role, active, password_salt, password_hash, created_at, last_login_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(user.id, user.name, user.email, user.role, user.active ? 1 : 0, user.passwordSalt, user.passwordHash, user.createdAt, null);
  return user;
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  sqlite.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
  sqlite
    .prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(token, userId, now, now + SESSION_TTL_MS);
  return token;
}

function logActivity(user, action, entity, summary) {
  sqlite
    .prepare(
      `INSERT INTO activity (id, at, user_id, user_name, action, entity, summary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      'a_' + crypto.randomBytes(5).toString('hex'),
      new Date().toISOString(),
      user?.id || null,
      user?.name || 'سیستم',
      action,
      entity,
      summary
    );
  // Keep latest 500 entries
  sqlite.exec(`
    DELETE FROM activity WHERE id NOT IN (
      SELECT id FROM activity ORDER BY at DESC LIMIT 500
    )
  `);
}

function isStrongPassword(password) {
  const s = String(password || '');
  return s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
}

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigin = (process.env.CORS_ORIGIN || '').trim();
const defaultJsonParser = express.json({ limit: '100kb' });
const contentJsonParser = express.json({ limit: '1mb' });
const mediaJsonParser = express.json({ limit: '14mb' });

const CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.ingest.sentry.io https://*.ingest.de.sentry.io",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (isRequestSecure(req)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (!req.path.startsWith('/uploads/')) {
    res.setHeader('Content-Security-Policy', CSP_POLICY);
  }
  next();
});

// Scoped JSON limits: keep unauthenticated endpoints capped at 100kb;
// /api/content and /api/media run their larger parsers AFTER auth(true).
app.use((req, res, next) => {
  if (req.method === 'PUT' && req.path === '/api/content') return next();
  if (req.method === 'POST' && req.path === '/api/media') return next();
  return defaultJsonParser(req, res, next);
});

// CORS: explicit origin allowlist only (never wildcard with credentials)
app.use((req, res, next) => {
  const reqOrigin = req.headers.origin;
  if (!IS_PROD && reqOrigin) {
    res.setHeader('Access-Control-Allow-Origin', reqOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  } else if (allowedOrigin && reqOrigin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  }
  next();
});

/* ------------------- response compression (br / gzip) --------------- */
// Zero-dependency compression for text assets (HTML, JS, CSS, SVG, JSON).
const COMPRESSIBLE_RE = /^(text\/|application\/(javascript|json|xml|manifest\+json|x-javascript)|image\/svg\+xml|font\/)/i;
const compressionCache = new Map();
const COMPRESSION_CACHE_MAX = 160;

app.use((req, res, next) => {
  if (req.method === 'HEAD') return next();
  const ae = String(req.headers['accept-encoding'] || '');
  const enc = /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null;
  if (!enc) return next();

  const chunks = [];
  let length = 0;
  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);

  const push = (chunk, encoding) => {
    if (chunk === undefined || chunk === null) return;
    if (typeof chunk === 'string') chunk = Buffer.from(chunk, typeof encoding === 'string' ? encoding : 'utf8');
    chunks.push(chunk);
    length += chunk.length;
  };

  res.write = function (chunk, encoding, cb) {
    if (typeof chunk === 'function') { cb = chunk; chunk = undefined; }
    push(chunk, encoding);
    if (typeof encoding === 'function') encoding();
    else if (typeof cb === 'function') cb();
    return true;
  };

  res.end = function (chunk, encoding, cb) {
    if (typeof chunk === 'function') { cb = chunk; chunk = undefined; encoding = undefined; }
    else if (typeof encoding === 'function') { cb = encoding; encoding = undefined; }
    push(chunk, encoding);

    const body = Buffer.concat(chunks, length);
    const ct = String(res.getHeader('Content-Type') || '');
    const alreadyEncoded = !!res.getHeader('Content-Encoding');
    if (alreadyEncoded || !COMPRESSIBLE_RE.test(ct) || body.length < 1024 || res.statusCode >= 300) {
      if (!res.getHeader('Content-Length')) res.setHeader('Content-Length', body.length);
      return origEnd(body, cb);
    }
    res.setHeader('Content-Encoding', enc);
    res.setHeader('Vary', 'Accept-Encoding');
    res.removeHeader('Content-Length');
    const done = (err, out) => {
      if (err) {
        res.removeHeader('Content-Encoding');
        res.setHeader('Content-Length', body.length);
        return origEnd(body, cb);
      }
      res.setHeader('Content-Length', out.length);
      origEnd(out, cb);
    };
    const isStaticAsset = /^\/(assets|fonts)\//.test(req.path || '');
    const canCache = isStaticAsset && !/text\/html/i.test(ct);
    const etag = String(res.getHeader('ETag') || res.getHeader('Last-Modified') || '');
    const cacheKey = `${enc}:${req.path}:${body.length}:${etag}`;
    if (canCache) {
      const cached = compressionCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Length', cached.length);
        return origEnd(cached, cb);
      }
    }
    const store = (out) => {
      if (!canCache) return;
      if (compressionCache.size >= COMPRESSION_CACHE_MAX) {
        const firstKey = compressionCache.keys().next().value;
        if (firstKey !== undefined) compressionCache.delete(firstKey);
      }
      compressionCache.set(cacheKey, out);
    };
    if (enc === 'br') {
      zlib.brotliCompress(
        body,
        { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: body.length } },
        (err, out) => {
          if (!err && out) store(out);
          done(err, out);
        }
      );
    } else {
      zlib.gzip(body, { level: 6 }, (err, out) => {
        if (!err && out) store(out);
        done(err, out);
      });
    }
    return res;
  };

  next();
});

app.use(
  '/uploads',
  express.static(UPLOAD_DIR, {
    maxAge: '7d',
    fallthrough: true,
    setHeaders(res, filePath) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      // Sandbox non-raster uploads (SVG/PDF) so direct tab navigation cannot execute script on app origin
      if (/\.(svg|pdf)$/i.test(filePath)) {
        res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'");
      }
    },
  })
);

function auth(required = true) {
  return (req, res, next) => {
    const cookies = parseCookies(req.headers.cookie);
    const cookieToken = cookies[SESSION_COOKIE_NAME] || '';
    const header = req.headers.authorization || '';
    const bearerToken = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const token = cookieToken || bearerToken;
    const usedCookie = Boolean(cookieToken);

    if (!token) {
      if (!required) return next();
      return res.status(401).json({ error: 'برای دسترسی ابتدا وارد شوید.' });
    }

    // Defense-in-depth CSRF check for cookie-authenticated state-changing requests
    if (usedCookie && !['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !isSameOriginOrAllowed(req, allowedOrigin)) {
      return res.status(403).json({ error: 'درخواست نامعتبر است (بررسی مبدأ ناموفق).' });
    }

    const now = Date.now();
    sqlite.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now);
    const session = sqlite.prepare('SELECT token, user_id, expires_at FROM sessions WHERE token = ?').get(token);
    if (!session) {
      if (usedCookie) clearSessionCookie(req, res);
      if (!required) return next();
      return res.status(401).json({ error: 'نشست منقضی شده است؛ دوباره وارد شوید.' });
    }
    const user = rowToUser(sqlite.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id));
    if (!user || !user.active) {
      if (usedCookie) clearSessionCookie(req, res);
      if (!required) return next();
      return res.status(401).json({ error: 'حساب کاربری غیرفعال است.' });
    }
    req.user = user;
    req.token = token;
    next();
  };
}

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'این عملیات فقط برای مدیر سیستم مجاز است.' });
  }
  next();
};

const wrap = (fn) => (req, res) => {
  try {
    fn(req, res);
  } catch (err) {
    console.error('[cms] error:', err);
    Sentry.captureException(err);
    if (!res.headersSent) res.status(500).json({ error: 'خطای داخلی سرور.' });
  }
};

/* ---------------------------- health ------------------------------ */

app.get('/api/health', wrap((_req, res) => {
  res.json({
    ok: true,
    name: 'atifarzam-cms',
    db: 'sqlite',
    needsSetup: needsSetup(),
    time: new Date().toISOString(),
  });
}));

/* ---------------------- one-time bootstrap setup ------------------ */

app.get('/api/auth/setup-status', wrap((_req, res) => {
  res.json({ needsSetup: needsSetup() });
}));

app.post('/api/auth/verify-setup-key', wrap((req, res) => {
  if (!needsSetup()) {
    return res.status(403).json({ error: 'راه‌اندازی اولیه قبلاً انجام شده است.' });
  }
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const rl = checkSetupRateLimit(ip);
  if (!rl.allowed) {
    return res.status(429).json({
      error: `تعداد تلاش‌های ناموفق زیاد است. لطفاً ${rl.retryAfterSec} ثانیه دیگر دوباره تلاش کنید.`,
    });
  }
  const { setupKey } = req.body || {};
  if (!verifySetupKey(setupKey)) {
    recordSetupFailure(ip);
    return res.status(401).json({ error: 'کلید راه‌اندازی اولیه نامعتبر است.' });
  }
  clearSetupFailures(ip);
  res.json({ valid: true });
}));

app.post('/api/auth/setup', wrap((req, res) => {
  if (!needsSetup()) {
    return res.status(403).json({ error: 'راه‌اندازی اولیه قبلاً انجام شده است و این مسیر بسته است.' });
  }
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const rl = checkSetupRateLimit(ip);
  if (!rl.allowed) {
    return res.status(429).json({
      error: `تعداد تلاش‌های ناموفق زیاد است. لطفاً ${rl.retryAfterSec} ثانیه دیگر دوباره تلاش کنید.`,
    });
  }
  const { setupKey, name, email, password } = req.body || {};
  if (!verifySetupKey(setupKey)) {
    recordSetupFailure(ip);
    return res.status(401).json({ error: 'کلید راه‌اندازی اولیه نامعتبر است.' });
  }
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').toLowerCase().trim();
  if (cleanName.length < 2) return res.status(400).json({ error: 'لطفاً نام مدیر اصلی را وارد کنید.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return res.status(400).json({ error: 'آدرس ایمیل معتبر نیست.' });
  if (!isStrongPassword(password)) {
    return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر و شامل حروف انگلیسی و عدد باشد.' });
  }

  sqlite.exec('BEGIN IMMEDIATE');
  try {
    if (userCount() > 0) {
      sqlite.exec('ROLLBACK');
      return res.status(403).json({ error: 'راه‌اندازی اولیه قبلاً انجام شده است.' });
    }
    const admin = createUser({
      name: cleanName,
      email: cleanEmail,
      role: 'admin',
      password,
      active: true,
    });
    const nowIso = new Date().toISOString();
    sqlite.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(nowIso, admin.id);
    admin.lastLoginAt = nowIso;

    // Permanently invalidate setup key after first admin is created
    deleteMeta('setupKeyHash');
    deleteMeta('setupKeySalt');
    setMeta('setupCompletedAt', nowIso);
    touchUpdatedAt();
    logActivity(admin, 'create', 'auth', 'راه‌اندازی اولیه سرور و ایجاد مدیر اصلی');
    const token = createSession(admin.id);
    sqlite.exec('COMMIT');
    clearSetupFailures(ip);
    setSessionCookie(req, res, token);
    res.status(201).json({ user: publicUser(admin) });
  } catch (err) {
    try { sqlite.exec('ROLLBACK'); } catch { /* ignore */ }
    throw err;
  }
}));

/* ---------------------------- auth -------------------------------- */

app.post('/api/auth/login', wrap((req, res) => {
  if (needsSetup()) {
    return res.status(409).json({
      error: 'ابتدا باید با کلید راه‌اندازی اولیه، حساب مدیر اصلی را بسازید.',
      needsSetup: true,
    });
  }
  const ip = clientIp(req);
  const ipLimit = loginIpLimiter.check(ip);
  if (!ipLimit.allowed) {
    res.setHeader('Retry-After', String(ipLimit.retryAfterSec));
    return res.status(429).json({
      error: `تعداد تلاش‌های ناموفق زیاد است. لطفاً ${ipLimit.retryAfterSec} ثانیه دیگر دوباره تلاش کنید.`,
    });
  }
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'ایمیل و رمز عبور الزامی است.' });
  const cleanEmail = String(email).toLowerCase().trim();
  const accountKey = `${ip}|${cleanEmail}`;
  const acctLimit = loginAccountLimiter.check(accountKey);
  if (!acctLimit.allowed) {
    res.setHeader('Retry-After', String(acctLimit.retryAfterSec));
    return res.status(429).json({
      error: `تعداد تلاش‌های ناموفق زیاد است. لطفاً ${acctLimit.retryAfterSec} ثانیه دیگر دوباره تلاش کنید.`,
    });
  }
  const user = rowToUser(
    sqlite.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail)
  );
  if (!user || !verifyPassword(password, user)) {
    loginIpLimiter.hit(ip);
    loginAccountLimiter.hit(accountKey);
    return res.status(401).json({ error: 'ایمیل یا رمز عبور اشتباه است.' });
  }
  if (!user.active) return res.status(403).json({ error: 'حساب کاربری شما غیرفعال شده است.' });
  loginAccountLimiter.clear(accountKey);
  const token = createSession(user.id);
  const nowIso = new Date().toISOString();
  sqlite.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(nowIso, user.id);
  user.lastLoginAt = nowIso;
  logActivity(user, 'login', 'auth', 'ورود به پنل مدیریت');
  touchUpdatedAt();
  setSessionCookie(req, res, token);
  res.json({ user: publicUser(user) });
}));

app.post('/api/auth/logout', auth(false), wrap((req, res) => {
  if (req.token) {
    sqlite.prepare('DELETE FROM sessions WHERE token = ?').run(req.token);
  }
  clearSessionCookie(req, res);
  res.json({ ok: true });
}));

app.get('/api/auth/me', auth(true), wrap((req, res) => {
  res.json({ user: publicUser(req.user) });
}));

app.post('/api/auth/password', auth(true), wrap((req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'رمز فعلی و رمز جدید الزامی است.' });
  if (!isStrongPassword(newPassword)) {
    return res.status(400).json({ error: 'رمز جدید باید حداقل ۸ کاراکتر و شامل حروف انگلیسی و عدد باشد.' });
  }
  if (!verifyPassword(currentPassword, req.user)) return res.status(400).json({ error: 'رمز فعلی اشتباه است.' });
  const { salt, hash } = hashSecret(newPassword);
  sqlite.prepare('UPDATE users SET password_salt = ?, password_hash = ? WHERE id = ?').run(salt, hash, req.user.id);
  sqlite.prepare('DELETE FROM sessions WHERE user_id = ? AND token != ?').run(req.user.id, req.token);
  logActivity(req.user, 'update', 'auth', 'تغییر رمز عبور شخصی');
  touchUpdatedAt();
  res.json({ ok: true });
}));

/* --------------------------- content ------------------------------ */

app.get('/api/content', wrap((_req, res) => {
  const { content, updatedAt } = getContent();
  res.json({ content, updatedAt });
}));

app.put('/api/content', auth(true), contentJsonParser, wrap((req, res) => {
  const next = req.body?.content;
  if (!next || typeof next !== 'object' || Array.isArray(next)) {
    return res.status(400).json({ error: 'ساختار محتوا نامعتبر است.' });
  }
  if (req.user.role !== 'admin') {
    const current = getContent().content;
    const a = JSON.stringify(current?.global ?? {});
    const b = JSON.stringify(next.global ?? {});
    if (a !== b) {
      return res.status(403).json({ error: 'ویرایش تنظیمات کلی سایت فقط برای مدیر سیستم مجاز است.' });
    }
  }
  const updatedAt = touchUpdatedAt();
  sqlite
    .prepare(
      'INSERT INTO content (id, json, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at'
    )
    .run(JSON.stringify(next), updatedAt);
  logActivity(req.user, 'update', 'content', 'به‌روزرسانی محتوای سایت');
  res.json({ ok: true, updatedAt });
}));

/* ---------------------------- media ------------------------------- */

const MIME_EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'image/x-icon': 'ico',
  'application/pdf': 'pdf',
};

app.get('/api/media', auth(true), wrap((_req, res) => {
  const rows = sqlite.prepare('SELECT * FROM media ORDER BY created_at DESC').all();
  res.json({ items: rows.map(rowToMedia) });
}));

app.post('/api/media', auth(true), mediaJsonParser, wrap((req, res) => {
  const limitKey = `${req.user.id}|${clientIp(req)}`;
  const rl = mediaLimiter.check(limitKey);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: `تعداد آپلودها از حد مجاز گذشته است. لطفاً ${rl.retryAfterSec} ثانیه دیگر دوباره تلاش کنید.`,
    });
  }
  mediaLimiter.hit(limitKey);
  const { filename = 'file', mime = '', data, alt = '' } = req.body || {};
  const ext = MIME_EXT[mime];
  if (!ext) return res.status(400).json({ error: 'فرمت فایل مجاز نیست (PNG, JPG, WEBP, GIF, SVG, AVIF, ICO, PDF).' });
  if (typeof data !== 'string' || !data) return res.status(400).json({ error: 'محتوای فایل ارسال نشده است.' });
  const base64 = data.includes(',') ? data.split(',').pop() : data;
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0) return res.status(400).json({ error: 'فایل خالی است.' });
  if (buffer.length > MAX_UPLOAD_BYTES) return res.status(413).json({ error: 'حجم فایل بیشتر از ۸ مگابایت است.' });
  if (ext === 'svg') {
    if (!isSafeSvg(buffer)) {
      return res.status(400).json({ error: 'فایل SVG نامعتبر است یا شامل کد/اسکریپت غیرمجاز می‌باشد.' });
    }
  } else if (!isValidMagicBytes(ext, buffer)) {
    return res.status(400).json({ error: 'محتوای فایل با فرمت اعلام‌شده همخوانی ندارد.' });
  }
  const id = 'm_' + crypto.randomBytes(6).toString('hex');
  const storedName = `${id}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, storedName), buffer);
  const item = {
    id,
    filename: storedName,
    originalName: String(filename).slice(0, 160),
    url: `/uploads/${storedName}`,
    mime,
    size: buffer.length,
    alt: String(alt || '').slice(0, 240),
    createdAt: new Date().toISOString(),
    uploadedBy: req.user.name,
  };
  sqlite
    .prepare(
      `INSERT INTO media (id, filename, original_name, url, mime, size, alt, created_at, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(item.id, item.filename, item.originalName, item.url, item.mime, item.size, item.alt, item.createdAt, item.uploadedBy);
  logActivity(req.user, 'create', 'media', `آپلود رسانه: ${item.originalName}`);
  touchUpdatedAt();
  res.status(201).json({ item });
}));

app.patch('/api/media/:id', auth(true), wrap((req, res) => {
  const row = sqlite.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'رسانه پیدا نشد.' });
  const alt = typeof req.body?.alt === 'string' ? req.body.alt.slice(0, 240) : row.alt;
  const originalName =
    typeof req.body?.originalName === 'string' && req.body.originalName.trim()
      ? req.body.originalName.trim().slice(0, 160)
      : row.original_name;
  sqlite.prepare('UPDATE media SET alt = ?, original_name = ? WHERE id = ?').run(alt, originalName, row.id);
  logActivity(req.user, 'update', 'media', `ویرایش رسانه: ${originalName}`);
  touchUpdatedAt();
  const updated = sqlite.prepare('SELECT * FROM media WHERE id = ?').get(row.id);
  res.json({ item: rowToMedia(updated) });
}));

app.delete('/api/media/:id', auth(true), wrap((req, res) => {
  const row = sqlite.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'رسانه پیدا نشد.' });
  sqlite.prepare('DELETE FROM media WHERE id = ?').run(row.id);
  const safeName = path.basename(String(row.filename || ''));
  const file = path.resolve(UPLOAD_DIR, safeName);
  const uploadRoot = path.resolve(UPLOAD_DIR) + path.sep;
  if (safeName && file.startsWith(uploadRoot) && fs.existsSync(file)) fs.unlinkSync(file);
  logActivity(req.user, 'delete', 'media', `حذف رسانه: ${row.original_name}`);
  touchUpdatedAt();
  res.json({ ok: true });
}));

/* --------------------------- messages ----------------------------- */

const MESSAGE_TYPES = ['demo', 'contact', 'newsletter'];
const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'];

app.post('/api/messages', wrap((req, res) => {
  const ip = clientIp(req);
  const rl = messagesLimiter.check(ip);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: `تعداد درخواست‌های ارسالی زیاد است. لطفاً ${rl.retryAfterSec} ثانیه دیگر دوباره تلاش کنید.`,
    });
  }
  messagesLimiter.hit(ip);
  const b = req.body || {};
  const type = MESSAGE_TYPES.includes(b.type) ? b.type : 'contact';
  const email = String(b.email || '').trim().slice(0, 160);
  const name = String(b.name || '').trim().slice(0, 120);
  const phone = String(b.phone || '').trim().slice(0, 40);
  if (type === 'newsletter') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'آدرس ایمیل معتبر نیست.' });
  } else {
    if (!name) return res.status(400).json({ error: 'نام و نام خانوادگی الزامی است.' });
    if (!phone && !email) return res.status(400).json({ error: 'شماره تماس یا ایمیل الزامی است.' });
  }
  const id = 'msg_' + crypto.randomBytes(6).toString('hex');
  const finalName = name || 'مشترک خبرنامه';
  sqlite
    .prepare(
      `INSERT INTO messages (id, type, status, name, org, phone, email, message, note, meta_json, created_at)
       VALUES (?, ?, 'new', ?, ?, ?, ?, ?, '', ?, ?)`
    )
    .run(
      id,
      type,
      finalName,
      String(b.org || '').trim().slice(0, 160),
      phone,
      email,
      String(b.message || '').trim().slice(0, 4000),
      JSON.stringify(b.meta && typeof b.meta === 'object' ? b.meta : {}),
      new Date().toISOString()
    );
  logActivity(
    null,
    'create',
    'message',
    `پیام جدید (${type === 'newsletter' ? 'خبرنامه' : type === 'demo' ? 'درخواست دمو' : 'تماس'}): ${finalName}`
  );
  touchUpdatedAt();
  res.status(201).json({ ok: true, id });
}));

app.get('/api/messages', auth(true), wrap((req, res) => {
  const { status, type } = req.query || {};
  const clauses = [];
  const params = [];
  if (status && MESSAGE_STATUSES.includes(String(status))) {
    clauses.push('status = ?');
    params.push(String(status));
  }
  if (type && MESSAGE_TYPES.includes(String(type))) {
    clauses.push('type = ?');
    params.push(String(type));
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = sqlite.prepare(`SELECT * FROM messages ${where} ORDER BY created_at DESC`).all(...params);
  res.json({ items: rows.map(rowToMessage) });
}));

app.patch('/api/messages/:id', auth(true), wrap((req, res) => {
  const row = sqlite.prepare('SELECT * FROM messages WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'پیام پیدا نشد.' });
  const status = req.body?.status && MESSAGE_STATUSES.includes(req.body.status) ? req.body.status : row.status;
  const note = typeof req.body?.note === 'string' ? req.body.note.slice(0, 1000) : row.note;
  sqlite.prepare('UPDATE messages SET status = ?, note = ? WHERE id = ?').run(status, note, row.id);
  touchUpdatedAt();
  const updated = sqlite.prepare('SELECT * FROM messages WHERE id = ?').get(row.id);
  res.json({ item: rowToMessage(updated) });
}));

app.delete('/api/messages/:id', auth(true), wrap((req, res) => {
  const row = sqlite.prepare('SELECT * FROM messages WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'پیام پیدا نشد.' });
  sqlite.prepare('DELETE FROM messages WHERE id = ?').run(row.id);
  logActivity(req.user, 'delete', 'message', `حذف پیام: ${row.name}`);
  touchUpdatedAt();
  res.json({ ok: true });
}));

/* ---------------------------- users ------------------------------- */

app.get('/api/users', auth(true), requireAdmin, wrap((_req, res) => {
  const rows = sqlite.prepare('SELECT * FROM users ORDER BY created_at ASC').all();
  res.json({ items: rows.map((r) => publicUser(rowToUser(r))) });
}));

app.post('/api/users', auth(true), requireAdmin, wrap((req, res) => {
  const { name, email, role, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'نام، ایمیل و رمز عبور الزامی است.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'ایمیل معتبر نیست.' });
  if (!isStrongPassword(password)) {
    return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر و شامل حروف انگلیسی و عدد باشد.' });
  }
  const cleanEmail = String(email).toLowerCase().trim();
  const existing = sqlite.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) return res.status(409).json({ error: 'این ایمیل قبلاً ثبت شده است.' });
  const user = createUser({ name, email: cleanEmail, role, password });
  logActivity(req.user, 'create', 'user', `ایجاد کاربر: ${user.name} (${user.role})`);
  touchUpdatedAt();
  res.status(201).json({ item: publicUser(user) });
}));

app.patch('/api/users/:id', auth(true), requireAdmin, wrap((req, res) => {
  const user = rowToUser(sqlite.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id));
  if (!user) return res.status(404).json({ error: 'کاربر پیدا نشد.' });
  const { name, role, active, password } = req.body || {};
  const activeAdmins = Number(
    sqlite.prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND active = 1").get()?.cnt || 0
  );
  const isLastAdmin = user.role === 'admin' && user.active && activeAdmins <= 1;
  if (role && role !== 'admin' && isLastAdmin) return res.status(400).json({ error: 'حداقل یک مدیر فعال باید باقی بماند.' });
  if (active === false && isLastAdmin) return res.status(400).json({ error: 'حداقل یک مدیر فعال باید باقی بماند.' });

  const nextName = typeof name === 'string' && name.trim() ? name.trim().slice(0, 120) : user.name;
  const nextRole = role === 'admin' || role === 'editor' ? role : user.role;
  const nextActive = typeof active === 'boolean' ? active : user.active;
  let nextSalt = user.passwordSalt;
  let nextHash = user.passwordHash;
  if (typeof password === 'string' && password) {
    if (!isStrongPassword(password)) {
      return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر و شامل حروف انگلیسی و عدد باشد.' });
    }
    const hashed = hashSecret(password);
    nextSalt = hashed.salt;
    nextHash = hashed.hash;
    sqlite.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  }
  if (!nextActive) {
    sqlite.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  }
  sqlite
    .prepare('UPDATE users SET name = ?, role = ?, active = ?, password_salt = ?, password_hash = ? WHERE id = ?')
    .run(nextName, nextRole, nextActive ? 1 : 0, nextSalt, nextHash, user.id);
  logActivity(req.user, 'update', 'user', `ویرایش کاربر: ${nextName}`);
  touchUpdatedAt();
  const updated = rowToUser(sqlite.prepare('SELECT * FROM users WHERE id = ?').get(user.id));
  res.json({ item: publicUser(updated) });
}));

app.delete('/api/users/:id', auth(true), requireAdmin, wrap((req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'نمی‌توانید حساب خودتان را حذف کنید.' });
  const user = rowToUser(sqlite.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id));
  if (!user) return res.status(404).json({ error: 'کاربر پیدا نشد.' });
  const activeAdmins = Number(
    sqlite.prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND active = 1").get()?.cnt || 0
  );
  if (user.role === 'admin' && user.active && activeAdmins <= 1) {
    return res.status(400).json({ error: 'حداقل یک مدیر فعال باید باقی بماند.' });
  }
  sqlite.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  sqlite.prepare('DELETE FROM users WHERE id = ?').run(user.id);
  logActivity(req.user, 'delete', 'user', `حذف کاربر: ${user.name}`);
  touchUpdatedAt();
  res.json({ ok: true });
}));

/* ------------------------- activity & backup ----------------------- */

app.get('/api/activity', auth(true), wrap((req, res) => {
  const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
  const rows = sqlite.prepare('SELECT * FROM activity ORDER BY at DESC LIMIT ?').all(limit);
  res.json({
    items: rows.map((r) => ({
      id: r.id,
      at: r.at,
      userId: r.user_id,
      userName: r.user_name,
      action: r.action,
      entity: r.entity,
      summary: r.summary,
    })),
  });
}));

app.get('/api/stats', auth(true), wrap((_req, res) => {
  const { content, updatedAt } = getContent();
  const msgTotal = Number(sqlite.prepare('SELECT COUNT(*) AS cnt FROM messages').get()?.cnt || 0);
  const msgNew = Number(sqlite.prepare("SELECT COUNT(*) AS cnt FROM messages WHERE status = 'new'").get()?.cnt || 0);
  const msgDemo = Number(sqlite.prepare("SELECT COUNT(*) AS cnt FROM messages WHERE type = 'demo'").get()?.cnt || 0);
  const msgNews = Number(sqlite.prepare("SELECT COUNT(*) AS cnt FROM messages WHERE type = 'newsletter'").get()?.cnt || 0);
  const mediaRow = sqlite.prepare('SELECT COUNT(*) AS cnt, COALESCE(SUM(size), 0) AS bytes FROM media').get();
  res.json({
    messages: { total: msgTotal, new: msgNew, demo: msgDemo, newsletter: msgNews },
    media: Number(mediaRow?.cnt || 0),
    users: userCount(),
    heroSlides: content?.home?.hero?.slides?.length || 0,
    hardwareModels: content?.hardware?.models?.length || 0,
    reports: content?.software?.showcase?.reports?.length || 0,
    updatedAt,
    storageBytes: Number(mediaRow?.bytes || 0),
    dbEngine: 'sqlite',
  });
}));

app.get('/api/backup', auth(true), requireAdmin, wrap((_req, res) => {
  const { content } = getContent();
  const media = sqlite.prepare('SELECT * FROM media ORDER BY created_at DESC').all().map(rowToMedia);
  const messages = sqlite.prepare('SELECT * FROM messages ORDER BY created_at DESC').all().map(rowToMessage);
  const users = sqlite.prepare('SELECT * FROM users ORDER BY created_at ASC').all().map((r) => publicUser(rowToUser(r)));
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="atifarzam-cms-backup-${new Date().toISOString().slice(0, 10)}.json"`
  );
  res.json({
    exportedAt: new Date().toISOString(),
    dbEngine: 'sqlite',
    content,
    media,
    messages,
    users,
  });
}));

/* ---------------------- static SPA (production) ------------------- */

if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      setHeaders(res, filePath) {
        const fp = filePath.replace(/\\/g, '/');
        if (/\/assets\//.test(fp)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/\.(woff2?|webp|png|jpe?g|gif|svg|ico|pdf)$/i.test(fp)) {
          res.setHeader('Cache-Control', 'public, max-age=2592000');
        } else if (/index\.html$/.test(fp)) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );
  app.get(/^(?!\/api\/|\/uploads\/).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use('/api', (_req, res) => res.status(404).json({ error: 'مسیر API پیدا نشد.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({ error: 'حجم درخواست بیش از حد مجاز است.' });
  }
  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err?.status === 400)) {
    return res.status(400).json({ error: 'ساختار JSON نامعتبر است.' });
  }
  console.error('[cms] unhandled:', err);
  Sentry.captureException(err);
  res.status(500).json({ error: 'خطای داخلی سرور.' });
});

initDb();
const sessionCleanupTimer = setInterval(() => {
  try {
    sqlite.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
  } catch (err) {
    console.error('[cms] session cleanup error:', err);
  }
}, 60 * 60 * 1000);
sessionCleanupTimer.unref?.();

const server = app.listen(PORT, HOST, () => {
  console.log(`[cms] API server ready on http://${HOST}:${PORT}`);
  console.log(`[cms] SQLite DB: ${DB_FILE}`);
  console.log(`[cms] Uploads dir: ${UPLOAD_DIR}`);
});

const shutdown = () => {
  clearInterval(sessionCleanupTimer);
  server.close(() => {
    try { sqlite?.close(); } catch { /* ignore */ }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref?.();
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
