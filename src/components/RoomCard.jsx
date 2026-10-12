import { useState } from "react";
import { Button } from "@/components/Button";
import { FacilityChips } from "@/components/FacilityChips";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { RoomPrice } from "@/components/RoomPrice";
import { CheckAvailabilityModal } from "@/components/CheckAvailabilityModal";
import { SafeImage } from "@/components/admin/SafeImage";
import { galleryImagesOf, roomSummary } from "@/lib/roomDisplay";

const THUMBNAIL_LIMIT = 4;

/**
 * Room listing card. Shows the backend primary image, a thumbnail strip with a
 * "+N" overflow tile, name/description, price (or "Price on request"),
 * capacity/breakfast line, facility chips, and Check Availability + View
 * Details actions. Every value comes from the room record — nothing is faked.
 */
export function RoomCard({ room }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showAvailability, setShowAvailability] = useState(false);

  const gallery = galleryImagesOf(room);
  const primary = gallery[0] ?? null;
  const summary = roomSummary(room);
  const detailsHref = `/rooms/${room.apiId ?? room.id}`;
  const thumbnails = gallery.slice(0, THUMBNAIL_LIMIT);
  const remaining = gallery.length - thumbnails.length;

  const lightboxImages = gallery.map((image) => ({
    src: image.src,
    title: image.alt || room.name,
    alt: image.alt || room.name,
    category: "Rooms",
    width: 1200,
    height: 800,
  }));

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative">
        <button
          type="button"
          onClick={() => primary && setLightboxIndex(0)}
          disabled={!primary}
          aria-label={
            gallery.length > 0
              ? `Open ${gallery.length} photos of ${room.name}`
              : room.name
          }
          className="block w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:cursor-default"
        >
          <SafeImage
            src={primary?.src}
            alt={primary?.alt || room.name}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </button>
        {gallery.length > 0 ? (
          <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center rounded-full bg-ink/75 px-3 py-1.5 text-xs font-semibold text-snow backdrop-blur-sm">
            {gallery.length} photos
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-xl font-bold text-text">{room.name}</h3>
        {room.shortDescription ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {room.shortDescription}
          </p>
        ) : null}

        {gallery.length > 1 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {thumbnails.map((image, index) => (
              <li key={image.id ?? image.src}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open photo ${index + 1} of ${room.name}`}
                  className="relative h-14 w-16 overflow-hidden rounded-lg border border-line transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                >
                  <SafeImage
                    src={image.src}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </button>
              </li>
            ))}
            {remaining > 0 ? (
              <li>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(THUMBNAIL_LIMIT)}
                  aria-label={`Open all ${gallery.length} photos of ${room.name}`}
                  className="grid h-14 w-16 place-items-center rounded-lg border border-line text-xs font-semibold text-muted transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                >
                  +{remaining}
                </button>
              </li>
            ) : null}
          </ul>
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

      {lightboxIndex !== null && lightboxImages.length > 0 ? (
        <GalleryLightbox
          images={lightboxImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onSelect={setLightboxIndex}
        />
      ) : null}

      {showAvailability ? (
        <CheckAvailabilityModal
          room={room}
          onClose={() => setShowAvailability(false)}
        />
      ) : null}
    </article>
  );
}
