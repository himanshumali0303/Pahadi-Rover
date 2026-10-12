// Response normalizers — the second half of the schema-assumption layer
// (see schema.js). Every function here is tolerant of the small shape
// differences a DRF backend may present (bare array vs { results: [...] }
// pagination, snake_case vs camelCase aliases) so pages receive ONE stable
// shape. If the backend contract is confirmed to differ, fix it here only.

import { mediaUrl } from "./client";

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
  const src = readImage(record);
  return {
    id: asId(record?.id),
    src,
    title,
    alt: pick(record, ["alt", "image_alt"]) ?? title,
    category: pick(record, ["category", "tag"]) ?? "Gallery",
    width: 1200,
    height: 800,
  };
}

/** Testimonial record -> the shape the testimonials section renders. */
export function mapTestimonialRecord(record) {
  const rating = Number(pick(record, ["rating", "stars"]));
  return {
    id: asId(record?.id),
    name: pick(record, ["name", "author", "author_name", "guest_name"]) ?? "",
    location: pick(record, ["location", "city"]),
    quote: pick(record, ["quote", "content", "text", "review"]) ?? "",
    rating: Number.isFinite(rating) && rating >= 1 ? Math.min(5, Math.round(rating)) : 5,
    context: pick(record, ["context", "stay_type", "occasion"]),
  };
}

/** Cafe item record -> the menu item shape. */
export function mapCafeItemRecord(record) {
  return {
    id: asId(record?.id),
    name: pick(record, ["name", "title"]) ?? "",
    description: pick(record, ["description", "details"]),
    price: pick(record, ["price"]),
    tags: asArray(pick(record, ["tags", "labels"])),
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
    items: items.map(mapCafeItemRecord),
  };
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
    alt: pick(record, ["alt", "image_alt", "caption"]) ?? "Room photo",
    isPrimary: Boolean(pick(record, ["is_primary", "isPrimary", "primary"])),
  };
}

/**
 * Room record -> the public room shape. `facilities` and `images` are filled
 * in by the caller after fetching the per-room endpoints.
 */
export function mapRoomRecord(record) {
  return {
    id: asId(record?.id),
    apiId: asId(record?.id),
    name: pick(record, ["name", "title"]) ?? "",
    shortDescription:
      pick(record, ["short_description", "shortDescription", "summary"]) ??
      pick(record, ["description", "long_description"]) ??
      "",
    longDescription:
      pick(record, ["long_description", "longDescription"]) ??
      pick(record, ["short_description", "description"]) ??
      "",
    facilities: [],
    images: [],
    maxGuests: pick(record, ["max_guests", "maxGuests", "capacity"]),
    bedrooms: pick(record, ["bedrooms", "bedroom_count"]),
    bathrooms: pick(record, ["bathrooms", "bathroom_count"]),
    price: pick(record, ["price", "rate"]),
    priceUnit: pick(record, ["price_unit", "priceUnit", "rate_unit"]),
    breakfast: pick(record, ["breakfast", "breakfast_info"]),
    availabilityText: pick(record, ["availability_text", "availabilityText"]),
  };
}
