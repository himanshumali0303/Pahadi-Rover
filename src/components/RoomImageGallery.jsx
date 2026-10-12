import { useState } from "react";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { SafeImage } from "@/components/admin/SafeImage";

/**
 * Room image gallery for the details page: a large primary image, a thumbnail
 * strip that swaps the main image, and a lightbox with prev/next. Images are
 * already ordered (backend primary first) by galleryImagesOf(). Broken URLs
 * fall back to a neutral placeholder via SafeImage.
 */
export function RoomImageGallery({ images = [], roomName = "Room" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  if (images.length === 0) {
    return (
      <SafeImage
        src={null}
        alt={`No photos available for ${roomName}`}
        className="aspect-[4/3] w-full rounded-2xl"
      />
    );
  }

  const active = images[Math.min(activeIndex, images.length - 1)];
  const lightboxImages = images.map((image) => ({
    src: image.src,
    title: image.alt || roomName,
    alt: image.alt || roomName,
    category: roomName,
    width: 1200,
    height: 800,
  }));

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-line bg-mist">
        <button
          type="button"
          onClick={() => setLightboxIndex(activeIndex)}
          aria-label={`Open ${roomName} photo ${activeIndex + 1} of ${images.length}`}
          className="group relative block w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
        >
          <SafeImage
            src={active.src}
            alt={active.alt}
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <span className="pointer-events-none absolute right-4 bottom-4 inline-flex items-center rounded-full bg-ink/75 px-3.5 py-1.5 text-xs font-semibold text-snow backdrop-blur-sm">
            View all {images.length} photos
          </span>
        </button>
      </div>

      {images.length > 1 ? (
        <ul className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <li key={image.id ?? image.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show photo ${index + 1} of ${roomName}`}
                aria-current={index === activeIndex}
                className={`relative h-16 w-20 overflow-hidden rounded-lg border transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi ${
                  index === activeIndex
                    ? "border-pahadi ring-2 ring-pahadi/30"
                    : "border-line opacity-80 hover:opacity-100"
                }`}
              >
                <SafeImage
                  src={image.src}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {lightboxIndex !== null && lightboxImages.length > 0 ? (
        <GalleryLightbox
          images={lightboxImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onSelect={setLightboxIndex}
        />
      ) : null}
    </>
  );
}
