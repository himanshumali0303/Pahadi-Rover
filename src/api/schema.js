// Backend schema assumptions — the single place field names live.
//
// The backend was not available in the workspace, so every payload/response
// field below is an ASSUMPTION chosen to match the site's own long-standing
// data model (src/data/*) and conventional DRF practice. If the real backend
// differs, adjust only this file and src/api/normalize.js — no page or
// component changes should be needed.
//
// Assumed record shapes (read side, normalised in normalize.js):
//   Gallery     { id, title, image, category?, alt? }
//   Testimonial { id, name, location?, quote, rating?, context? }
//   Category    { id, name, blurb?, description? }
//   CafeItem    { id, name, description?, price?, tags? }
//   Room        { id, name, short_description?, long_description?, price?,
//                 price_unit?, max_guests?, bedrooms?, bathrooms?,
//                 breakfast?, availability_text? }
//   Facility    { id, name, description? }
//   RoomImage   { id, image, alt?, is_primary? }
//
// Assumed auth contract (simplejwt / dj-rest-auth style):
//   POST /api/auth/register/  { username, email, password, re_password }
//     -> 201 { access, refresh } (auto sign-in) OR 200/201 without tokens
//   POST /api/auth/login/     { username, password } -> { access, refresh }
//   POST /api/auth/refresh/   { refresh } -> { access } (refresh may rotate)
//
// Image fields are assumed to be plain URL strings in JSON. No multipart
// upload is attempted: the real upload field name/method is unconfirmed and
// inventing one would risk corrupting data.

export const GALLERY_FIELDS = {
  title: "title",
  image: "image",
  category: "category",
  alt: "alt",
};

export const TESTIMONIAL_FIELDS = {
  name: "name",
  location: "location",
  quote: "quote",
  rating: "rating",
  context: "context",
};

export const CATEGORY_FIELDS = {
  name: "name",
  blurb: "blurb",
};

export const ITEM_FIELDS = {
  name: "name",
  description: "description",
  price: "price",
  tags: "tags",
};

export const ROOM_FIELDS = {
  name: "name",
  shortDescription: "short_description",
  longDescription: "long_description",
  price: "price",
  // PROPOSED backend field — not yet confirmed. `per_night` | `per_person`.
  priceUnit: "price_unit",
  maxGuests: "max_guests",
  bedrooms: "bedrooms",
  bathrooms: "bathrooms",
  // OPTIONAL free-text breakfast note (e.g. "Breakfast included"). Only shown
  // when the backend actually provides it — never inferred.
  breakfast: "breakfast",
};

export const FACILITY_FIELDS = {
  name: "name",
  description: "description",
};

export const ROOM_IMAGE_FIELDS = {
  image: "image",
  alt: "alt",
  // PROPOSED backend field marking the card/gallery primary photo.
  isPrimary: "is_primary",
};

// PROPOSED server-side filter query parameter names. The backend owner has
// stated filtering exists (max guests, bedrooms, bathrooms, min/max price) but
// the exact query keys were not available to inspect — confirm these before
// relying on them. They live here so a single edit updates the whole app.
export const ROOM_FILTER_PARAMS = {
  maxGuests: "max_guests",
  bedrooms: "bedrooms",
  bathrooms: "bathrooms",
  minPrice: "min_price",
  maxPrice: "max_price",
};

/** Maps the filter UI's state onto the (assumed) set of backend query params. */
export function buildRoomFilterParams(filters = {}) {
  const out = {};
  const add = (state, value) => {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 0) {
      out[ROOM_FILTER_PARAMS[state]] = numeric;
    }
  };
  add("maxGuests", filters.maxGuests);
  add("bedrooms", filters.bedrooms);
  add("bathrooms", filters.bathrooms);
  add("minPrice", filters.minPrice);
  add("maxPrice", filters.maxPrice);
  return out;
}

/** Builds the register payload from the form's { username, email, password, confirm }. */
export function buildRegisterPayload({ username, email, password, confirm }) {
  return {
    username: username.trim(),
    email: email.trim(),
    password,
    re_password: confirm,
  };
}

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
