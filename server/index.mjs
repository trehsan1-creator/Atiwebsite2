/**
 * AtiFarzam CMS API Server
 * - JSON-file store at data/db.json (atomic writes)
 * - scrypt password hashing, opaque session tokens (7 days)
 * - Roles: admin (full), editor (content + media + messages; no users/global settings)
 * - Media uploads saved to public/uploads and served at /uploads/*
 * - Serves built SPA from dist/ when present
 */
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOAD_DIR = path.join(ROOT, 'public', 'uploads');
const DEFAULT_CONTENT_FILE = path.join(ROOT, 'shared', 'default-content.json');
const DIST_DIR = path.join(ROOT, 'dist');

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '127.0.0.1';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const defaultContent = () => JSON.parse(fs.readFileSync(DEFAULT_CONTENT_FILE, 'utf8'));

/* ------------------------------------------------------------------ */
/* Store                                                              */
/* ------------------------------------------------------------------ */

let db = null;

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, user) {
  try {
    const { hash } = hashPassword(password, user.passwordSalt);
    const a = Buffer.from(hash, 'hex');
    const b = Buffer.from(user.passwordHash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function makeUser({ name, email, role = 'editor', password, active = true }) {
  const { salt, hash } = hashPassword(password);
  return {
    id: 'u_' + crypto.randomBytes(5).toString('hex'),
    name,
    email: String(email).toLowerCase().trim(),
    role: role === 'admin' ? 'admin' : 'editor',
    active,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };
}

function seedDb() {
  const admin = makeUser({
    name: 'مدیر سایت',
    email: 'admin@atifarzam.ir',
    role: 'admin',
    password: 'Admin@1234',
  });
  const editor = makeUser({
    name: 'ویرایشگر محتوا',
    email: 'editor@atifarzam.ir',
    role: 'editor',
    password: 'Editor@1234',
  });
  return {
    meta: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1 },
    users: [admin, editor],
    sessions: [],
    content: defaultContent(),
    media: [],
    messages: [],
    activity: [],
  };
}

function loadDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      db.users ||= [];
      db.sessions ||= [];
      db.media ||= [];
      db.messages ||= [];
      db.activity ||= [];
      db.content ||= defaultContent();
      return;
    } catch (err) {
      console.error('[cms] db.json is corrupted, backing up and reseeding:', err.message);
      fs.copyFileSync(DB_FILE, `${DB_FILE}.corrupt-${Date.now()}.bak`);
    }
  }
  db = seedDb();
  saveDb();
  console.log('[cms] Seeded new database. Default logins:');
  console.log('      admin  -> admin@atifarzam.ir  / Admin@1234');
  console.log('      editor -> editor@atifarzam.ir / Editor@1234');
}

function saveDb() {
  db.meta.updatedAt = new Date().toISOString();
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

function logActivity(user, action, entity, summary) {
  db.activity.unshift({
    id: 'a_' + crypto.randomBytes(5).toString('hex'),
    at: new Date().toISOString(),
    userId: user?.id || null,
    userName: user?.name || 'سیستم',
    action,
    entity,
    summary,
  });
  if (db.activity.length > 500) db.activity.length = 500;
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

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '14mb' }));

// Permissive CORS for local dev (Vite proxies /api anyway)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

/* ------------------- response compression (br / gzip) --------------- */
// Zero-dependency compression for text assets (HTML, JS, CSS, SVG, JSON).
const COMPRESSIBLE_RE = /^(text\/|application\/(javascript|json|xml|manifest\+json|x-javascript)|image\/svg\+xml|font\/)/i;
// Small in-memory cache so each static asset is compressed only once.
const compressionCache = new Map();
const COMPRESSION_CACHE_MAX = 160;

app.use((req, res, next) => {
  if (req.method === 'HEAD') return next();
  const ae = String(req.headers['accept-encoding'] || '');
  const enc = /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null;
  if (!enc) return next();

  const chunks = [];
  let length = 0;
  let passthrough = false;
  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);

  const push = (chunk, encoding) => {
    if (chunk === undefined || chunk === null) return;
    if (typeof chunk === 'string') chunk = Buffer.from(chunk, typeof encoding === 'string' ? encoding : 'utf8');
    chunks.push(chunk);
    length += chunk.length;
  };

  res.write = function (chunk, encoding, cb) {
    if (passthrough) return origWrite(chunk, encoding, cb);
    if (typeof chunk === 'function') { cb = chunk; chunk = undefined; }
    push(chunk, encoding);
    if (typeof encoding === 'function') encoding();
    else if (typeof cb === 'function') cb();
    return true;
  };

  res.end = function (chunk, encoding, cb) {
    if (passthrough) return origEnd(chunk, encoding, cb);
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
    // Only cache immutable static assets (never HTML/API), keyed by ETag/Last-Modified
    // so a rebuild with the same byte length can never serve a stale compressed body.
    const isStaticAsset = /^\/(assets|fonts)\//.test(req.path || '');
    const canCache = isStaticAsset && !/text\/html/i.test(ct);
    const etag = String(res.getHeader('ETag') || res.getHeader('Last-Modified') || '');
    const cacheKey = `${enc}:${req.originalUrl}:${body.length}:${etag}`;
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

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', fallthrough: true }));

function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) {
      if (!required) return next();
      return res.status(401).json({ error: 'برای دسترسی ابتدا وارد شوید.' });
    }
    const now = Date.now();
    db.sessions = db.sessions.filter((s) => s.expiresAt > now);
    const session = db.sessions.find((s) => s.token === token);
    if (!session) {
      if (!required) return next();
      return res.status(401).json({ error: 'نشست منقضی شده است؛ دوباره وارد شوید.' });
    }
    const user = db.users.find((u) => u.id === session.userId);
    if (!user || user.active === false) {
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
    if (!res.headersSent) res.status(500).json({ error: 'خطای داخلی سرور: ' + (err?.message || 'نامشخص') });
  }
};

/* ---------------------------- health ------------------------------ */

app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'atifarzam-cms', time: new Date().toISOString() }));

/* ---------------------------- auth -------------------------------- */

app.post('/api/auth/login', wrap((req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'ایمیل و رمز عبور الزامی است.' });
  const user = db.users.find((u) => u.email === String(email).toLowerCase().trim());
  if (!user || !verifyPassword(password, user)) {
    return res.status(401).json({ error: 'ایمیل یا رمز عبور اشتباه است.' });
  }
  if (user.active === false) return res.status(403).json({ error: 'حساب کاربری شما غیرفعال شده است.' });
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions.push({
    token,
    userId: user.id,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  user.lastLoginAt = new Date().toISOString();
  logActivity(user, 'login', 'auth', 'ورود به پنل مدیریت');
  saveDb();
  res.json({ token, user: publicUser(user) });
}));

app.post('/api/auth/logout', auth(false), wrap((req, res) => {
  if (req.token) {
    db.sessions = db.sessions.filter((s) => s.token !== req.token);
    saveDb();
  }
  res.json({ ok: true });
}));

app.get('/api/auth/me', auth(true), wrap((req, res) => {
  res.json({ user: publicUser(req.user) });
}));

app.post('/api/auth/password', auth(true), wrap((req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'رمز فعلی و رمز جدید الزامی است.' });
  if (String(newPassword).length < 8) return res.status(400).json({ error: 'رمز جدید باید حداقل ۸ کاراکتر باشد.' });
  if (!verifyPassword(currentPassword, req.user)) return res.status(400).json({ error: 'رمز فعلی اشتباه است.' });
  const { salt, hash } = hashPassword(newPassword);
  req.user.passwordSalt = salt;
  req.user.passwordHash = hash;
  // invalidate other sessions
  db.sessions = db.sessions.filter((s) => s.userId !== req.user.id || s.token === req.token);
  logActivity(req.user, 'update', 'auth', 'تغییر رمز عبور شخصی');
  saveDb();
  res.json({ ok: true });
}));

/* --------------------------- content ------------------------------ */

app.get('/api/content', wrap((_req, res) => {
  res.json({ content: db.content, updatedAt: db.meta.updatedAt });
}));

app.put('/api/content', auth(true), wrap((req, res) => {
  const next = req.body?.content;
  if (!next || typeof next !== 'object') return res.status(400).json({ error: 'ساختار محتوا نامعتبر است.' });
  if (req.user.role !== 'admin') {
    const a = JSON.stringify(db.content?.global ?? {});
    const b = JSON.stringify(next.global ?? {});
    if (a !== b) {
      return res.status(403).json({ error: 'ویرایش تنظیمات کلی سایت فقط برای مدیر سیستم مجاز است.' });
    }
  }
  db.content = next;
  db.meta.updatedAt = new Date().toISOString();
  logActivity(req.user, 'update', 'content', 'به‌روزرسانی محتوای سایت');
  saveDb();
  res.json({ ok: true, updatedAt: db.meta.updatedAt });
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
  res.json({ items: db.media });
}));

app.post('/api/media', auth(true), wrap((req, res) => {
  const { filename = 'file', mime = '', data, alt = '' } = req.body || {};
  const ext = MIME_EXT[mime];
  if (!ext) return res.status(400).json({ error: 'فرمت فایل مجاز نیست (PNG, JPG, WEBP, GIF, SVG, AVIF, ICO, PDF).' });
  if (typeof data !== 'string' || !data) return res.status(400).json({ error: 'محتوای فایل ارسال نشده است.' });
  const base64 = data.includes(',') ? data.split(',').pop() : data;
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0) return res.status(400).json({ error: 'فایل خالی است.' });
  if (buffer.length > MAX_UPLOAD_BYTES) return res.status(413).json({ error: 'حجم فایل بیشتر از ۸ مگابایت است.' });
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
  db.media.unshift(item);
  logActivity(req.user, 'create', 'media', `آپلود رسانه: ${item.originalName}`);
  saveDb();
  res.status(201).json({ item });
}));

app.patch('/api/media/:id', auth(true), wrap((req, res) => {
  const item = db.media.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'رسانه پیدا نشد.' });
  if (typeof req.body?.alt === 'string') item.alt = req.body.alt.slice(0, 240);
  if (typeof req.body?.originalName === 'string' && req.body.originalName.trim()) {
    item.originalName = req.body.originalName.trim().slice(0, 160);
  }
  logActivity(req.user, 'update', 'media', `ویرایش رسانه: ${item.originalName}`);
  saveDb();
  res.json({ item });
}));

app.delete('/api/media/:id', auth(true), wrap((req, res) => {
  const idx = db.media.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'رسانه پیدا نشد.' });
  const [item] = db.media.splice(idx, 1);
  const file = path.join(UPLOAD_DIR, item.filename);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  logActivity(req.user, 'delete', 'media', `حذف رسانه: ${item.originalName}`);
  saveDb();
  res.json({ ok: true });
}));

/* --------------------------- messages ----------------------------- */

const MESSAGE_TYPES = ['demo', 'contact', 'newsletter'];
const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'];

app.post('/api/messages', wrap((req, res) => {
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
  const item = {
    id: 'msg_' + crypto.randomBytes(6).toString('hex'),
    type,
    status: 'new',
    name: name || 'مشترک خبرنامه',
    org: String(b.org || '').trim().slice(0, 160),
    phone,
    email,
    message: String(b.message || '').trim().slice(0, 4000),
    meta: b.meta && typeof b.meta === 'object' ? b.meta : {},
    createdAt: new Date().toISOString(),
  };
  db.messages.unshift(item);
  logActivity(null, 'create', 'message', `پیام جدید (${type === 'newsletter' ? 'خبرنامه' : type === 'demo' ? 'درخواست دمو' : 'تماس'}): ${item.name}`);
  saveDb();
  res.status(201).json({ ok: true, id: item.id });
}));

app.get('/api/messages', auth(true), wrap((req, res) => {
  const { status, type } = req.query || {};
  let items = db.messages;
  if (status && MESSAGE_STATUSES.includes(String(status))) items = items.filter((m) => m.status === status);
  if (type && MESSAGE_TYPES.includes(String(type))) items = items.filter((m) => m.type === type);
  res.json({ items });
}));

app.patch('/api/messages/:id', auth(true), wrap((req, res) => {
  const item = db.messages.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'پیام پیدا نشد.' });
  if (req.body?.status && MESSAGE_STATUSES.includes(req.body.status)) item.status = req.body.status;
  if (typeof req.body?.note === 'string') item.note = req.body.note.slice(0, 1000);
  saveDb();
  res.json({ item });
}));

app.delete('/api/messages/:id', auth(true), wrap((req, res) => {
  const idx = db.messages.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'پیام پیدا نشد.' });
  const [item] = db.messages.splice(idx, 1);
  logActivity(req.user, 'delete', 'message', `حذف پیام: ${item.name}`);
  saveDb();
  res.json({ ok: true });
}));

/* ---------------------------- users ------------------------------- */

app.get('/api/users', auth(true), requireAdmin, wrap((_req, res) => {
  res.json({ items: db.users.map(publicUser) });
}));

app.post('/api/users', auth(true), requireAdmin, wrap((req, res) => {
  const { name, email, role, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'نام، ایمیل و رمز عبور الزامی است.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'ایمیل معتبر نیست.' });
  if (String(password).length < 8) return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
  if (db.users.some((u) => u.email === String(email).toLowerCase().trim())) {
    return res.status(409).json({ error: 'این ایمیل قبلاً ثبت شده است.' });
  }
  const user = makeUser({ name: String(name).trim().slice(0, 120), email, role, password });
  db.users.push(user);
  logActivity(req.user, 'create', 'user', `ایجاد کاربر: ${user.name} (${user.role})`);
  saveDb();
  res.status(201).json({ item: publicUser(user) });
}));

app.patch('/api/users/:id', auth(true), requireAdmin, wrap((req, res) => {
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'کاربر پیدا نشد.' });
  const { name, role, active, password } = req.body || {};
  const activeAdmins = db.users.filter((u) => u.role === 'admin' && u.active !== false);
  const isLastAdmin = user.role === 'admin' && activeAdmins.length <= 1;
  if (role && role !== 'admin' && isLastAdmin) return res.status(400).json({ error: 'حداقل یک مدیر فعال باید باقی بماند.' });
  if (active === false && isLastAdmin) return res.status(400).json({ error: 'حداقل یک مدیر فعال باید باقی بماند.' });
  if (typeof name === 'string' && name.trim()) user.name = name.trim().slice(0, 120);
  if (role === 'admin' || role === 'editor') user.role = role;
  if (typeof active === 'boolean') {
    user.active = active;
    if (!active) db.sessions = db.sessions.filter((s) => s.userId !== user.id);
  }
  if (typeof password === 'string' && password) {
    if (password.length < 8) return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
    const { salt, hash } = hashPassword(password);
    user.passwordSalt = salt;
    user.passwordHash = hash;
    db.sessions = db.sessions.filter((s) => s.userId !== user.id);
  }
  logActivity(req.user, 'update', 'user', `ویرایش کاربر: ${user.name}`);
  saveDb();
  res.json({ item: publicUser(user) });
}));

app.delete('/api/users/:id', auth(true), requireAdmin, wrap((req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'نمی‌توانید حساب خودتان را حذف کنید.' });
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'کاربر پیدا نشد.' });
  const [user] = db.users.splice(idx, 1);
  const activeAdmins = db.users.filter((u) => u.role === 'admin' && u.active !== false);
  if (user.role === 'admin' && activeAdmins.length === 0) {
    db.users.splice(idx, 0, user);
    return res.status(400).json({ error: 'حداقل یک مدیر فعال باید باقی بماند.' });
  }
  db.sessions = db.sessions.filter((s) => s.userId !== user.id);
  logActivity(req.user, 'delete', 'user', `حذف کاربر: ${user.name}`);
  saveDb();
  res.json({ ok: true });
}));

/* ------------------------- activity & backup ----------------------- */

app.get('/api/activity', auth(true), wrap((req, res) => {
  const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
  res.json({ items: db.activity.slice(0, limit) });
}));

app.get('/api/stats', auth(true), wrap((_req, res) => {
  res.json({
    messages: {
      total: db.messages.length,
      new: db.messages.filter((m) => m.status === 'new').length,
      demo: db.messages.filter((m) => m.type === 'demo').length,
      newsletter: db.messages.filter((m) => m.type === 'newsletter').length,
    },
    media: db.media.length,
    users: db.users.length,
    heroSlides: db.content?.home?.hero?.slides?.length || 0,
    hardwareModels: db.content?.hardware?.models?.length || 0,
    reports: db.content?.software?.showcase?.reports?.length || 0,
    updatedAt: db.meta.updatedAt,
    storageBytes: db.media.reduce((sum, m) => sum + (m.size || 0), 0),
  });
}));

app.get('/api/backup', auth(true), requireAdmin, wrap((_req, res) => {
  res.setHeader('Content-Disposition', `attachment; filename="atifarzam-cms-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({
    exportedAt: new Date().toISOString(),
    content: db.content,
    media: db.media,
    messages: db.messages,
    users: db.users.map(publicUser),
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
  console.error('[cms] unhandled:', err);
  res.status(500).json({ error: 'خطای داخلی سرور.' });
});

loadDb();
app.listen(PORT, HOST, () => {
  console.log(`[cms] API server ready on http://${HOST}:${PORT}`);
  console.log(`[cms] data file: ${DB_FILE}`);
});
