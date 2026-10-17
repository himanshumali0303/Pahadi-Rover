import { useState } from "react";
import { ImageOff } from "lucide-react";
import { isImageLoaded, markImageLoaded } from "@/lib/imageCache";

/**
 * <img> with professional loading + error handling, independent of the API
 * request lifecycle:
 *   - a shimmer skeleton occupies the image's box until the bytes arrive;
 *   - the photo fades in once it has actually loaded;
 *   - a broken or missing URL shows a neutral placeholder instead of the
 *     browser's broken-image glyph.
 *
 * The caller's `className` is applied to an outer box so sizing, aspect ratio,
 * radius, positioning and hover transforms are preserved exactly; the inner
 * <img> simply fills that box with `object-cover`.
 */
export function SafeImage({ src, alt = "", className = "", ...rest }) {
  if (!src) {
    return <ImagePlaceholder alt={alt} className={className} />;
  }

  // Remount per URL so loading/error state resets whenever the image changes.
  return <ImageLoader key={src} src={src} alt={alt} className={className} {...rest} />;
}

function ImageLoader({ src, alt, className, ...rest }) {
  // A URL already loaded this session (or preloaded ahead of time) starts in
  // the "loaded" state, so returning to a slide shows it instantly with no
  // skeleton flash. The loader is keyed by `src` upstream, so this initializer
  // re-runs — and state resets — whenever the image URL changes.
  const [status, setStatus] = useState(() =>
    isImageLoaded(src) ? "loaded" : "loading",
  ); // loading | loaded | error

  if (status === "error") {
    return <ImagePlaceholder alt={alt} className={className} />;
  }

  // Keep the caller's own positioning utility when it sets one (e.g. the
  // absolutely-positioned gallery thumbnails); otherwise make the box a
  // positioning context for the shimmer overlay.
  const positioned = /(^|\s)(absolute|fixed|relative|sticky)(\s|$)/.test(className);
  const boxClass = `${positioned ? "" : "relative "}block overflow-hidden ${className}`;

  const handleLoad = () => {
    markImageLoaded(src);
    setStatus("loaded");
  };

  return (
    <div className={boxClass}>
      {status === "loading" ? (
        <span className="skeleton absolute inset-0" aria-hidden="true" />
      ) : null}
      <img
        ref={(node) => {
          // Cached images can be complete before React attaches onLoad.
          if (status === "loading" && node?.complete && node.naturalWidth > 0) {
            markImageLoaded(src);
            setStatus("loaded");
          }
        }}
        src={src}
        alt={alt}
        onLoad={handleLoad}
        onError={() => setStatus("error")}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          status === "loaded" ? "opacity-100" : "opacity-0"
        }`}
        {...rest}
      />
    </div>
  );
}

function ImagePlaceholder({ alt, className }) {
  return (
    <div
      className={`flex items-center justify-center bg-mist text-muted ${className}`}
      role="img"
      aria-label={alt || "Image unavailable"}
    >
      <ImageOff className="h-6 w-6" aria-hidden="true" />
    </div>
  );
}
