// Presentation helpers for a public room record (the shape produced by
// mapRoomRecord in src/api/normalize.js). Kept free of React so both the card
// and the details page share one definition of ordering, capacity and
// breakfast text.

/**
 * Gallery order: the backend-designated primary image first, then the rest in
 * their original order. Only entries with a usable `src` are kept.
 */
export function galleryImagesOf(room) {
  const images = Array.isArray(room?.images)
    ? room.images.filter((image) => image && image.src)
    : [];
  const primaryIndex = images.findIndex((image) => image.isPrimary);
  if (primaryIndex > 0) {
    return [
      images[primaryIndex],
      ...images.slice(0, primaryIndex),
      ...images.slice(primaryIndex + 1),
    ];
  }
  return images;
}

/** The main card/detail image, or null when the room has no images. */
export function primaryImageOf(room) {
  return galleryImagesOf(room)[0] ?? null;
}

/**
 * Breakfast text, only when the backend provides it — either a dedicated note
 * or a facility that literally names breakfast. Returns null when unknown so
 * the UI never claims breakfast is included on its own.
 */
export function breakfastLabel(room) {
  const explicit =
    typeof room?.breakfast === "string" ? room.breakfast.trim() : "";
  if (explicit) return explicit;
  const facilities = Array.isArray(room?.facilities) ? room.facilities : [];
  const match = facilities.find(
    (facility) => typeof facility === "string" && /breakfast/i.test(facility)
  );
  return match ?? null;
}

/**
 * Compact booking line: "Sleeps 2 · Double bed · 1 Bedroom · 1 Bath". Only
 * fields actually present are included; returns "" when none are available.
 */
export function roomSummary(room) {
  const parts = [];
  const guests = Number(room?.maxGuests);
  if (Number.isFinite(guests) && guests > 0) parts.push(`Sleeps ${guests}`);
  const bedType = typeof room?.bedType === "string" ? room.bedType.trim() : "";
  if (bedType) parts.push(bedType);
  const bedrooms = Number(room?.bedrooms);
  if (Number.isFinite(bedrooms) && bedrooms > 0) {
    parts.push(`${bedrooms} Bedroom${bedrooms === 1 ? "" : "s"}`);
  }
  const bathrooms = Number(room?.bathrooms);
  if (Number.isFinite(bathrooms) && bathrooms > 0) {
    parts.push(`${bathrooms} Bath${bathrooms === 1 ? "" : "s"}`);
  }
  const breakfast = breakfastLabel(room);
  if (breakfast) parts.push(breakfast);
  return parts.join(" · ");
}

/** Maximum guest capacity when the backend exposes it, else null. */
export function maxGuestsOf(room) {
  const guests = Number(room?.maxGuests);
  return Number.isFinite(guests) && guests > 0 ? Math.floor(guests) : null;
}
