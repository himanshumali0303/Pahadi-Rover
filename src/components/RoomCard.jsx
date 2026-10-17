import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { FacilityChips } from "@/components/FacilityChips";
import { RoomPrice } from "@/components/RoomPrice";
import { CheckAvailabilityModal } from "@/components/CheckAvailabilityModal";
import { SafeImage } from "@/components/admin/SafeImage";
import { galleryImagesOf, roomSummary } from "@/lib/roomDisplay";
import { preloadImage } from "@/lib/imageCache";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/Icons";

/**
 * Room listing card. Shows an image carousel (arrows, counter, wrap-around)
 * with images from the room API, plus name/description, price, summary,
 * facilities, and Check Availability + View Details actions.
 * Every value comes from the room record — nothing is faked.
 */
export function RoomCard({ room }) {
  const [showAvailability, setShowAvailability] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const images = useMemo(
    () => galleryImagesOf(room).filter((image) => image && image.src),
    [room],
  );
  const total = images.length;
  const safeIndex = total === 0 ? 0 : currentIndex % total;
  const currentImage = total > 0 ? images[safeIndex] : null;

  const summary = roomSummary(room);
  const detailsHref = `/rooms/${room.slug || room.apiId || room.id}`;

  // Warm the neighbouring slides so an arrow tap is instant. Only ±1 is
  // preloaded — never the whole gallery — and this never refetches room data.
  useEffect(() => {
    if (total <= 1) return;
    preloadImage(images[(safeIndex + 1) % total]?.src);
    preloadImage(images[(safeIndex - 1 + total) % total]?.src);
  }, [images, safeIndex, total]);

  const handlePrev = (e) => {
    e.stopPropagation();
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  const showArrows = total > 1;
  const showCounter = total > 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative bg-mist">
        {currentImage ? (
          <SafeImage
            key={currentImage.src}
            src={currentImage.src}
            alt={currentImage.alt || room.name}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="aspect-[4/3] w-full bg-mist flex items-center justify-center text-sm text-muted">
            No image available
          </div>
        )}
        {showArrows && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-ink/60 text-snow flex items-center justify-center hover:bg-ink/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe z-10"
            >
              <ChevronLeftIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-ink/60 text-snow flex items-center justify-center hover:bg-ink/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe z-10"
            >
              <ChevronRightIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </>
        )}
        {showCounter && (
          <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center rounded-full bg-ink/75 px-3 py-1.5 text-xs font-semibold text-snow backdrop-blur-sm z-10">
            {safeIndex + 1}/{total}
          </span>
        )}
        {showArrows ? (
          <div
            className="pointer-events-none absolute left-3 bottom-4 z-10 flex items-center gap-1.5"
            aria-hidden="true"
          >
            {images.map((image, index) => (
              <span
                key={image.id ?? image.src ?? index}
                className={`h-1.5 rounded-full transition-all ${
                  index === safeIndex ? "w-4 bg-snow" : "w-1.5 bg-snow/60"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-xl font-bold text-text">{room.name}</h3>
        {room.availabilityText ? (
          <span className="mt-2 inline-flex w-fit items-center rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-pahadi">
            {room.availabilityText}
          </span>
        ) : null}
        {room.shortDescription ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {room.shortDescription}
          </p>
        ) : null}

        <div className="mt-5">
          <RoomPrice price={room.price} priceUnit={room.priceUnit} />
        </div>
        {summary ? (
          <p className="mt-1.5 text-sm font-medium text-muted">{summary}</p>
        ) : null}

        {Array.isArray(room.facilities) && room.facilities.length > 0 ? (
          <div className="mt-4">
            <FacilityChips facilities={room.facilities} limit={5} />
          </div>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row">
          <Button
            onClick={() => setShowAvailability(true)}
            className="w-full sm:w-auto"
          >
            Check Availability
          </Button>
          <Button
            href={detailsHref}
            variant="outline"
            className="w-full text-text sm:w-auto"
          >
            View Details
          </Button>
        </div>
      </div>

      {showAvailability ? (
        <CheckAvailabilityModal
          room={room}
          onClose={() => setShowAvailability(false)}
        />
      ) : null}
    </article>
  );
}
