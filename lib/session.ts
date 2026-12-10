/** Small sessionStorage helpers. Safe to call during SSR (no-ops). */

export const FILTERS_KEY = "fieldlog:filters";
export const FROM_FEED_KEY = "fieldlog:from-feed";

export function readSession<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode / quota: ignore */
  }
}
