// Response normalizers — the second half of the schema-assumption layer
// (see schema.js). Every function here is tolerant of the small shape
// differences a DRF backend may present (bare array vs { results: [...] }
// pagination, snake_case vs camelCase aliases) so pages receive ONE stable
// shape. If the backend contract is confirmed to differ, fix it here only.

import { mediaUrl } from "./client.js";

/** Accepts a bare array or a paginated { results, count, next, previous } body. */
export function extractList(response) {
  const data = response?.data;
  if (Array.isArray(data)) {
    return { results: data, count: data.length, next: null, previous: null };
  }
  if (data && typeof data === "object" && Array.isArray(data.results)) {
    return {
      results: data.results,
      count: typeof data.count === "number" ? data.count : data.results.length,
      next: data.next ?? null,
      previous: data.previous ?? null,
    };
  }
  return { results: [], count: 0, next: null, previous: null };
}

function pick(record, keys) {
  for (const key of keys) {
    const value = record?.[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return null;
}

/**
 * The raw image field from a backend record, resolved to a displayable URL.
 * Shared by the public mappers and the admin edit forms (so edit prefill and
 * the live rendering always read the same field).
 */
export function readImage(record) {
  return mediaUrl(pick(record, ["image", "image_url", "url", "src"]));
}

function asArray(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }
  return [];
}

function asId(value) {
  return value == null ? null : String(value);
}

/** Gallery record -> the shape the public gallery renders. */
export function mapGalleryRecord(record) {
  const title = pick(record, ["title", "name", "caption"]) ?? "";
  const description = pick(record, ["description"]) ?? "";
  const src = readImage(record);
  return {
    id: asId(record?.id),
    src,
    title,
    // The backend stores the accessible description in `description`.
    alt: description || title,
    description,
    category: pick(record, ["category", "tag"]) ?? "Gallery",
    isActive: (record?.is_active ?? record?.isActive) === true,
    width: 1200,
    height: 800,
  };
}

/** Testimonial record -> the shape the testimonials section renders. */
export function mapTestimonialRecord(record) {
  const rating = Number(pick(record, ["rating", "stars"]));
  return {
    id: asId(record?.id),
    // `name` is read-only on the backend (the authenticated owner's name).
    name: pick(record, ["name", "author", "author_name", "guest_name"]) ?? "",
    // The backend stores the review text in `message`.
    quote: pick(record, ["message", "quote", "content", "text", "review"]) ?? "",
    rating: Number.isFinite(rating) && rating >= 1 ? Math.min(5, Math.round(rating)) : 5,
    location: pick(record, ["location", "city"]),
    context: pick(record, ["context", "stay_type", "occasion"]),
  };
}

/** Cafe item record -> the menu item shape. */
export function mapCafeItemRecord(record) {
  const images = Array.isArray(record?.images) ? record.images : [];
  const primary =
    images.find((image) => image?.is_primary === true) ?? images[0] ?? record;
  return {
    id: asId(record?.id),
    name: pick(record, ["name", "title"]) ?? "",
    description: pick(record, ["description", "details"]) ?? "",
    price: pick(record, ["price"]),
    tags: asArray(pick(record, ["tags", "labels"])),
    image: readImage(primary),
    // Explicit boolean check: only a literal `true` counts as available, so a
    // missing/garbage flag never accidentally exposes an unavailable item.
    isAvailable: (record?.is_available ?? record?.isavailable) === true,
  };
}

/** Cafe category record (+ its fetched items) -> the menu category shape. */
export function mapCafeCategoryRecord(record, items = []) {
  const name = pick(record, ["name", "title"]) ?? "";
  return {
    id: pick(record, ["id", "slug"]) != null ? String(pick(record, ["id", "slug"])) : name,
    apiId: asId(record?.id),
    name,
    blurb: pick(record, ["blurb", "description"]),
    isActive: (record?.is_active ?? record?.isactive) === true,
    items: items.map(mapCafeItemRecord),
  };
}

/**
 * Public menu payload -> promise of the customer-facing menu. The public
 * categories endpoint already nests items inside each category, so a single
 * request yields the whole menu. Accepts a bare array or a paginated
 * { results: [...] } body (see extractList).
 */
export function mapCafeMenu(payload) {
  return extractList({ data: payload }).results.map((record) =>
    mapCafeCategoryRecord(record, Array.isArray(record?.items) ? record.items : [])
  );
}

/**
 * Keeps only what a customer should see: categories explicitly marked active,
 * each carrying only items explicitly marked available. Categories left with
 * no available items are dropped so the UI never renders an empty block.
 */
export function selectVisibleMenu(categories) {
  return (Array.isArray(categories) ? categories : [])
    .filter((category) => category.isActive === true)
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => item.isAvailable === true),
    }))
    .filter((category) => category.items.length > 0);
}

/** Room facility record -> plain facility string used by the public cards. */
export function mapFacilityRecord(record) {
  return pick(record, ["name", "title", "label"]) ?? "";
}

/** Room image record -> { id, src, alt, isPrimary } used by RoomCard / gallery. */
export function mapRoomImageRecord(record) {
  const src = readImage(record);
  return {
    id: asId(record?.id),
    src,
    // The backend stores the accessible description in `alt_text`.
    alt: pick(record, ["alt_text", "alt", "image_alt", "caption"]) ?? "Room photo",
    isPrimary: Boolean(pick(record, ["is_primary", "isPrimary", "primary"])),
  };
}

/**
 * Room record -> the public room shape. The rooms endpoints nest `facilities`
 * and `images` inside each room, so both are mapped here directly (no per-room
 * sub-requests). Only images with a usable `src` are kept.
 */
export function mapRoomRecord(record) {
  const facilities = Array.isArray(record?.facilities)
    ? record.facilities.map(mapFacilityRecord).filter(Boolean)
    : [];
  const images = Array.isArray(record?.images)
    ? record.images.map(mapRoomImageRecord).filter((image) => image.src)
    : [];
  return {
    id: asId(record?.id),
    apiId: asId(record?.id),
    slug: pick(record, ["slug"]) ?? "",
    name: pick(record, ["name", "title"]) ?? "",
    shortDescription:
      pick(record, ["short_description", "shortDescription", "summary"]) ??
      pick(record, ["description", "long_description"]) ??
      "",
    longDescription:
      pick(record, ["long_description", "longDescription"]) ??
      pick(record, ["short_description", "description"]) ??
      "",
    facilities,
    images,
    maxGuests: pick(record, ["max_guests", "maxGuests", "capacity"]),
    bedrooms: pick(record, ["bedrooms", "bedroom_count"]),
    bathrooms: pick(record, ["bathrooms", "bathroom_count"]),
    bedType: pick(record, ["bed_type", "bedType", "bed"]),
    price: pick(record, ["price", "rate"]),
    priceUnit: pick(record, ["price_unit", "priceUnit", "rate_unit"]),
    breakfast: pick(record, ["breakfast", "breakfast_info"]),
    availabilityText: pick(record, ["availability_text", "availabilityText"]),
    // Explicit boolean check: only a literal `true` counts as active, so a
    // missing/garbage flag never accidentally exposes a hidden room.
    isActive: (record?.is_active ?? record?.isactive) === true,
  };
}
