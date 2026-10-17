// Backend schema contract — the single place field names live.
//
// These field names match the real Django REST backend (verified against the
// API schema at a1325a7). Only this file and src/api/normalize.js should need
// to change if the contract ever shifts — no page or component should.
//
// Record shapes (read side, normalised in normalize.js):
//   Gallery     { id, title, description, image, category, is_active, created_at, updated_at }
//   Testimonial { id, name (read-only = owner), message, rating (1-5), is_active, timestamps }
//   Category    { id, name, blurb, is_active, items: [...] }
//   CafeItem    { id, name, description, price (decimal rupees), tags (list), is_available }
//   Room        { id, slug, name, short_description, long_description, price,
//                 max_guests, bedrooms, bathrooms, bed_type, availability_text,
//                 is_active, facilities: [...], images: [...] }
//   Facility    { id, name }
//   RoomImage   { id, image, alt_text, is_primary }
//
// Image fields are DRF ImageFields: writes are multipart/form-data with the
// file under the field name below; reads come back as an absolute URL.
//
// Auth contract (simplejwt):
//   POST /api/auth/login/     { username, password } -> { access, refresh }
//   POST /api/auth/refresh/   { refresh } -> { access } (may rotate)
//   GET  /api/auth/me/        -> { id, username, ..., is_staff, is_superuser }
//   POST /api/auth/register/  -> always 403 "Public registration is disabled."

export const GALLERY_FIELDS = {
  title: "title",
  description: "description",
  image: "image",
  category: "category",
  isActive: "is_active",
};

// `name` is read-only on the backend (it is the authenticated owner's name).
export const TESTIMONIAL_FIELDS = {
  message: "message",
  rating: "rating",
  isActive: "is_active",
};

export const CATEGORY_FIELDS = {
  name: "name",
  blurb: "blurb",
  isActive: "is_active",
};

export const ITEM_FIELDS = {
  name: "name",
  description: "description",
  price: "price",
  tags: "tags",
  isAvailable: "is_available",
};

export const ROOM_FIELDS = {
  name: "name",
  slug: "slug",
  shortDescription: "short_description",
  longDescription: "long_description",
  price: "price",
  maxGuests: "max_guests",
  bedrooms: "bedrooms",
  bathrooms: "bathrooms",
  bedType: "bed_type",
  availabilityText: "availability_text",
  isActive: "is_active",
};

export const FACILITY_FIELDS = {
  name: "name",
};

export const ROOM_IMAGE_FIELDS = {
  image: "image",
  alt: "alt_text",
  isPrimary: "is_primary",
};

export function buildLoginPayload({ username, password }) {
  return { username: username.trim(), password };
}

/**
 * Tolerant token extraction — accepts the plain simplejwt shape
 * { access, refresh } as well as wrapped variants { tokens: {...} } /
 * { data: {...} } without ever inventing values.
 */
export function extractTokens(payload) {
  const candidates = [payload, payload?.tokens, payload?.data];
  for (const bag of candidates) {
    if (!bag || typeof bag !== "object") continue;
    const access = bag.access ?? bag.access_token ?? null;
    const refresh = bag.refresh ?? bag.refresh_token ?? null;
    if (access || refresh) return { access, refresh };
  }
  return { access: null, refresh: null };
}
