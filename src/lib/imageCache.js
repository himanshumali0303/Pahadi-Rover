/**
 * Session-wide image status cache.
 *
 * A small module-level Set of URLs that have finished loading. It exists so the
 * room carousel can:
 *   - show a revisited slide instantly (no skeleton flash), and
 *   - preload adjacent slides without touching React state or the API.
 *
 * Keeping this outside React also means a stale decode for slide A can never
 * flip the state of the mounted slide B — status is keyed by URL, not by the
 * component instance.
 */
const loadedImages = new Set();

export function isImageLoaded(src) {
  return typeof src === "string" && src.length > 0 && loadedImages.has(src);
}

export function markImageLoaded(src) {
  if (typeof src === "string" && src.length > 0) {
    loadedImages.add(src);
  }
}

/** Test/teardown hook — clears every remembered URL. */
export function clearImageCache() {
  loadedImages.clear();
}

/**
 * Warm the browser cache for a single URL in the background. Fire-and-forget:
 * it never blocks the visible image and is a no-op for URLs already loaded or
 * when there is no DOM (e.g. during unit tests / SSR).
 */
export function preloadImage(src) {
  if (typeof src !== "string" || src.length === 0) return;
  if (isImageLoaded(src)) return;
  if (typeof Image !== "function") return;

  const image = new Image();
  image.decoding = "async";
  image.onload = () => markImageLoaded(src);
  image.src = src;
}
