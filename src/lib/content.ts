import { useEffect, useState } from 'react';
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
