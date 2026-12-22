import defaultContent from '../../shared/default-content.json';

type SiteContent = typeof defaultContent;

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
