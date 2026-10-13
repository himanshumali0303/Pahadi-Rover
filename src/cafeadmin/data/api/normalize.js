// Maps the ASSUMED backend JSON contract to the panel's internal model.
//
// The backend was not available when this was written, so every field name and
// shape below is an assumption. This file is the single place to change if the
// real API differs — nothing else in the panel should care about payload shape.
//
// Assumed contract (documented in src/cafeadmin/data/api/README-ish comments):
//   * Endpoints:   GET/POST/PATCH/DELETE /cafes, /categories, /menu-items, /testimonials
//   * List shape:  a bare JSON array, or { results: [...] } / { data: [...] }
//   * Field names: identical to the internal model (camelCase)
//   * Prices:      integer minor units (paise), matching the internal model
//   * Validation errors: 400 with { field: message | [message], detail }

function str(value, fallback = "") {
    if (value == null) return fallback;
    return String(value);
}

function status(value) {
    return value === "inactive" ? "inactive" : "active";
}

function list(value) {
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.results)) return value.results;
    if (Array.isArray(value?.data)) return value.data;
    return [];
}

function minor(value) {
    if (value == null || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? Math.round(n) : null;
}

export function toCafe(raw = {}) {
    return {
        id: str(raw.id),
        name: str(raw.name),
        slug: str(raw.slug),
        description: str(raw.description),
        logo: str(raw.logo ?? raw.logoUrl),
        address: str(raw.address),
        phone: str(raw.phone),
        email: str(raw.email),
        openingHours: str(raw.openingHours),
        currency: (str(raw.currency) || "INR").toUpperCase(),
        timezone: str(raw.timezone),
        status: status(raw.status),
        createdAt: str(raw.createdAt ?? raw.created_at),
        updatedAt: str(raw.updatedAt ?? raw.updated_at),
    };
}

export function toCategory(raw = {}) {
    return {
        id: str(raw.id),
        cafeId: str(raw.cafeId ?? raw.cafe_id),
        name: str(raw.name),
        slug: str(raw.slug),
        description: str(raw.description),
        image: str(raw.image ?? raw.imageUrl),
        status: status(raw.status),
        displayOrder: Number(raw.displayOrder ?? raw.display_order ?? 0) || 0,
        createdAt: str(raw.createdAt ?? raw.created_at),
        updatedAt: str(raw.updatedAt ?? raw.updated_at),
    };
}

export function toMenuItem(raw = {}) {
    const prep = raw.preparationTime ?? raw.preparation_time;
    const tags = raw.dietaryTags ?? raw.dietary_tags;
    return {
        id: str(raw.id),
        cafeId: str(raw.cafeId ?? raw.cafe_id),
        categoryId: str(raw.categoryId ?? raw.category_id),
        name: str(raw.name),
        slug: str(raw.slug),
        shortDescription: str(raw.shortDescription ?? raw.short_description),
        description: str(raw.description),
        image: str(raw.image ?? raw.imageUrl),
        price: minor(raw.price) ?? 0,
        compareAtPrice: minor(raw.compareAtPrice ?? raw.compare_at_price),
        currency: (str(raw.currency) || "INR").toUpperCase(),
        itemType: raw.itemType ?? raw.item_type ?? "food",
        dietaryTags: Array.isArray(tags) ? tags.map((tag) => String(tag)) : [],
        preparationTime: prep == null || prep === "" ? null : Number(prep) || 0,
        isAvailable: raw.isAvailable !== false && raw.is_available !== false,
        isFeatured: raw.isFeatured === true || raw.is_featured === true,
        status: status(raw.status),
        displayOrder: Number(raw.displayOrder ?? raw.display_order ?? 0) || 0,
        createdAt: str(raw.createdAt ?? raw.created_at),
        updatedAt: str(raw.updatedAt ?? raw.updated_at),
    };
}

export function toTestimonial(raw = {}) {
    const rating = Number(raw.rating ?? raw.stars);
    return {
        id: str(raw.id),
        name: str(raw.name ?? raw.author),
        location: str(raw.location),
        quote: str(raw.quote ?? raw.content ?? raw.review),
        rating: Number.isFinite(rating) ? Math.min(5, Math.max(1, Math.round(rating))) : 5,
        context: str(raw.context ?? raw.stay_type),
        createdAt: str(raw.createdAt ?? raw.created_at),
        updatedAt: str(raw.updatedAt ?? raw.updated_at),
    };
}

export function toCafeList(payload) {
    return list(payload).map(toCafe);
}

export function toCategoryList(payload) {
    return list(payload).map(toCategory);
}

export function toMenuItemList(payload) {
    return list(payload).map(toMenuItem);
}

export function toTestimonialList(payload) {
    return list(payload).map(toTestimonial);
}

/** Internal model -> request body (camelCase, minor units). */
export function toCafePayload(input = {}) {
    return {
        name: input.name,
        slug: input.slug,
        description: input.description,
        logo: input.logo,
        address: input.address,
        phone: input.phone,
        email: input.email,
        openingHours: input.openingHours,
        currency: input.currency,
        timezone: input.timezone,
        status: input.status,
    };
}

export function toCategoryPayload(input = {}) {
    return {
        cafeId: input.cafeId,
        name: input.name,
        slug: input.slug,
        description: input.description,
        image: input.image,
        status: input.status,
        displayOrder: input.displayOrder,
    };
}

export function toMenuItemPayload(input = {}) {
    return {
        cafeId: input.cafeId,
        categoryId: input.categoryId,
        name: input.name,
        slug: input.slug,
        shortDescription: input.shortDescription,
        description: input.description,
        image: input.image,
        price: input.price,
        compareAtPrice: input.compareAtPrice,
        currency: input.currency,
        itemType: input.itemType,
        dietaryTags: input.dietaryTags,
        preparationTime: input.preparationTime,
        isAvailable: input.isAvailable,
        isFeatured: input.isFeatured,
        status: input.status,
        displayOrder: input.displayOrder,
    };
}

export function toTestimonialPayload(input = {}) {
    return {
        name: input.name,
        location: input.location,
        quote: input.quote,
        rating: input.rating,
        context: input.context,
    };
}
