import React, { useEffect, useState } from 'react';
import defaultContent from '../../shared/default-content.json';

export type SiteContent = typeof defaultContent;

/** Deep merge stored content over the defaults: objects merge, arrays/primitives replace. */
function deepMerge<T = unknown>(base: unknown, override: unknown): T {
  if (override === undefined || override === null) return base as T;
  if (Array.isArray(override)) return override as T;
  if (
    typeof override === 'object' &&
    typeof base === 'object' &&
    base !== null &&
    !Array.isArray(base)
  ) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const key of Object.keys(override as Record<string, unknown>)) {
      out[key] = deepMerge((base as Record<string, unknown>)[key], (override as Record<string, unknown>)[key]);
    }
    return out as T;
  }
  return override as T;
}

export function mergeContent(stored: unknown): SiteContent {
  return deepMerge<SiteContent>(defaultContent, stored || {});
}

let cachedContent: SiteContent | null = null;
let inflightPromise: Promise<SiteContent> | null = null;
const listeners = new Set<(c: SiteContent) => void>();

export function setSiteContentCache(next: unknown) {
  cachedContent = mergeContent(next);
  listeners.forEach((cb) => cb(cachedContent!));
}

function fetchSiteContentOnce(): Promise<SiteContent> {
  if (cachedContent) return Promise.resolve(cachedContent);
  if (inflightPromise) return inflightPromise;
  inflightPromise = fetch('/api/content', { headers: { Accept: 'application/json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const merged = mergeContent(data?.content);
      cachedContent = merged;
      listeners.forEach((cb) => cb(merged));
      return merged;
    })
    .catch(() => {
      cachedContent = mergeContent(null);
      return cachedContent;
    })
    .finally(() => {
      inflightPromise = null;
    });
  return inflightPromise;
}

export interface ImageTransformValue {
  scale?: number;
  rotate?: number;
  offsetX?: number;
  offsetY?: number;
  opacity?: number;
  flipX?: boolean;
  fit?: 'contain' | 'cover';
  mobile?: {
    scale?: number;
    rotate?: number;
    offsetX?: number;
    offsetY?: number;
    opacity?: number;
    flipX?: boolean;
    fit?: 'contain' | 'cover';
  };
}

export interface TextStyleValue {
  fontSize?: number;
  offsetX?: number;
  offsetY?: number;
  color?: string;
  fontWeight?: number;
  mobile?: {
    fontSize?: number;
    offsetX?: number;
    offsetY?: number;
    color?: string;
    fontWeight?: number;
  };
}

/** Reactive media-query hook for strict desktop (>=768px) vs mobile (<768px) isolation. */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

/**
 * Returns CSS transform styles strictly for the active viewport.
 * Desktop changes never affect mobile, and mobile changes never affect desktop.
 */
export function getImageTransformCss(
  t?: ImageTransformValue | null,
  isMobile = false
): React.CSSProperties | undefined {
  if (!t || typeof t !== 'object') return undefined;
  const active = isMobile ? t.mobile : t;
  if (!active || typeof active !== 'object') return undefined;
  const scale = typeof active.scale === 'number' && Number.isFinite(active.scale) ? active.scale : 1;
  const rotate = typeof active.rotate === 'number' && Number.isFinite(active.rotate) ? active.rotate : 0;
  const offsetX = typeof active.offsetX === 'number' && Number.isFinite(active.offsetX) ? active.offsetX : 0;
  const offsetY = typeof active.offsetY === 'number' && Number.isFinite(active.offsetY) ? active.offsetY : 0;
  const opacity = typeof active.opacity === 'number' && Number.isFinite(active.opacity) ? active.opacity : 1;
  const flipX = Boolean(active.flipX);
  const style: React.CSSProperties = {};
  if (opacity !== 1) style.opacity = opacity;
  if (scale !== 1 || rotate !== 0 || offsetX !== 0 || offsetY !== 0 || flipX) {
    style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${flipX ? -scale : scale}, ${scale}) rotate(${rotate}deg)`;
  }
  if (active.fit === 'cover' || active.fit === 'contain') style.objectFit = active.fit;
  return Object.keys(style).length > 0 ? style : undefined;
}

/**
 * Returns CSS text styles strictly for the active viewport.
 * Desktop changes never affect mobile, and mobile changes never affect desktop.
 */
export function getTextStyleCss(
  s?: TextStyleValue | null,
  isMobile = false
): React.CSSProperties | undefined {
  if (!s || typeof s !== 'object') return undefined;
  const active = isMobile ? s.mobile : s;
  if (!active || typeof active !== 'object') return undefined;
  const fontSize = typeof active.fontSize === 'number' && Number.isFinite(active.fontSize) ? active.fontSize : 1;
  const offsetX = typeof active.offsetX === 'number' && Number.isFinite(active.offsetX) ? active.offsetX : 0;
  const offsetY = typeof active.offsetY === 'number' && Number.isFinite(active.offsetY) ? active.offsetY : 0;
  const color = typeof active.color === 'string' && active.color.trim() ? active.color.trim() : '';
  const fontWeight = typeof active.fontWeight === 'number' && Number.isFinite(active.fontWeight) ? active.fontWeight : undefined;
  const style: React.CSSProperties = {};
  if (fontSize !== 1) style.fontSize = `${fontSize}em`;
  if (offsetX !== 0 || offsetY !== 0) {
    style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    style.display = 'inline-block';
  }
  if (color) style.color = color;
  if (fontWeight) style.fontWeight = fontWeight;
  return Object.keys(style).length > 0 ? style : undefined;
}

/** Shared hook that starts with bundled defaults and hydrates once from /api/content. */
export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(() => cachedContent || mergeContent(null));

  useEffect(() => {
    const onUpdate = (next: SiteContent) => setContent(next);
    listeners.add(onUpdate);
    if (!cachedContent) {
      void fetchSiteContentOnce();
    } else {
      setContent(cachedContent);
    }
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  return content;
}
