import { useState } from "react";
import { ImageOff } from "lucide-react";

/**
 * <img> with a graceful fallback: a broken or missing CMS-managed URL shows
 * a mist placeholder instead of a browser's broken-image glyph.
 */
export function SafeImage({ src, alt = "", className = "", ...rest }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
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

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
