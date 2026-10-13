// API repository implementation. Same interface as the mock repositories, but
// talks to the configured backend. The backend was NOT available while writing
// this, so the endpoints and payload fields are assumptions centralised in
// ./normalize.js (see that file for the documented contract).
//
// HTTP status codes are translated into the shared error taxonomy so the UI
// renders validation, conflict, not-found and network failures uniformly.

import { ApiError, ConflictError, NotFoundError, ValidationError } from "../errors.js";
import { request } from "./apiClient.js";
import {
    toCafe,
    toCafeList,
    toCafePayload,
    toCategory,
    toCategoryList,
    toCategoryPayload,
    toMenuItem,
    toMenuItemList,
    toMenuItemPayload,
    toTestimonial,
    toTestimonialList,
    toTestimonialPayload,
} from "./normalize.js";

function flattenValue(value) {
    if (value == null) return [];
    if (Array.isArray(value)) return value.flatMap(flattenValue);
    if (typeof value === "object") return Object.values(value).flatMap(flattenValue);
    const text = String(value).trim();
    return text ? [text] : [];
}

function extractFields(body) {
    const out = {};
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        const flat = flattenValue(body);
        if (flat.length) out._ = flat.join(" · ");
        return out;
    }
    const source = body.errors && typeof body.errors === "object" ? body.errors : body;
    for (const [key, value] of Object.entries(source)) {
        if (key === "detail" || key === "non_field_errors") {
            const flat = flattenValue(value);
            if (flat.length) out._ = flat.join(" · ");
            continue;
        }
        if (key === "errors") continue;
        const flat = flattenValue(value);
        if (flat.length) out[key] = flat.join(" · ");
    }
    return out;
}

/** Re-throws a transport ApiError as the matching domain error. */
function translate(error) {
    if (!(error instanceof ApiError)) throw error;
    const fields = extractFields(error.data);
    if (error.status === 400) {
        throw new ValidationError(
            Object.keys(fields).length ? fields : { _: "Please check the values you entered." }
        );
    }
    if (error.status === 404) {
        throw new NotFoundError(fields._ || "That record could not be found.");
    }
    if (error.status === 409) {
        throw new ConflictError(fields._ || "This action conflicts with a related record.", error.data);
    }
    throw error;
}

/** request() + status translation, so pages never see a raw transport error. */
async function http(method, path, options) {
    try {
        return await request(method, path, options);
    } catch (error) {
        translate(error);
    }
}

const cafes = {
    async list() {
        return toCafeList(await http("GET", "/cafes"));
    },
    async get(id) {
        return toCafe(await http("GET", `/cafes/${encodeURIComponent(id)}`));
    },
    async create(input) {
        return toCafe(await http("POST", "/cafes", { data: toCafePayload(input) }));
    },
    async update(id, input) {
        return toCafe(await http("PATCH", `/cafes/${encodeURIComponent(id)}`, { data: toCafePayload(input) }));
    },
    async remove(id) {
        await http("DELETE", `/cafes/${encodeURIComponent(id)}`);
        return true;
    },
};

const categories = {
    async list({ cafeId } = {}) {
        return toCategoryList(await http("GET", "/categories", { params: { cafeId } }));
    },
    async get(id) {
        return toCategory(await http("GET", `/categories/${encodeURIComponent(id)}`));
    },
    async create(input) {
        return toCategory(await http("POST", "/categories", { data: toCategoryPayload(input) }));
    },
    async update(id, input) {
        return toCategory(await http("PATCH", `/categories/${encodeURIComponent(id)}`, { data: toCategoryPayload(input) }));
    },
    async remove(id) {
        await http("DELETE", `/categories/${encodeURIComponent(id)}`);
        return true;
    },
    async reorder(cafeId, orderedIds) {
        return toCategoryList(await http("PATCH", "/categories/reorder", { data: { cafeId, order: orderedIds } }));
    },
};

const menuItems = {
    async list({ cafeId, categoryId } = {}) {
        return toMenuItemList(await http("GET", "/menu-items", { params: { cafeId, categoryId } }));
    },
    async get(id) {
        return toMenuItem(await http("GET", `/menu-items/${encodeURIComponent(id)}`));
    },
    async create(input) {
        return toMenuItem(await http("POST", "/menu-items", { data: toMenuItemPayload(input) }));
    },
    async update(id, input) {
        return toMenuItem(await http("PATCH", `/menu-items/${encodeURIComponent(id)}`, { data: toMenuItemPayload(input) }));
    },
    async remove(id) {
        await http("DELETE", `/menu-items/${encodeURIComponent(id)}`);
        return true;
    },
};

const testimonials = {
    async list() {
        return toTestimonialList(await http("GET", "/testimonials"));
    },
    async get(id) {
        return toTestimonial(await http("GET", `/testimonials/${encodeURIComponent(id)}`));
    },
    async create(input) {
        return toTestimonial(await http("POST", "/testimonials", { data: toTestimonialPayload(input) }));
    },
    async update(id, input) {
        return toTestimonial(await http("PATCH", `/testimonials/${encodeURIComponent(id)}`, { data: toTestimonialPayload(input) }));
    },
    async remove(id) {
        await http("DELETE", `/testimonials/${encodeURIComponent(id)}`);
        return true;
    },
};

export function createApiRepositories() {
    return { cafes, categories, menuItems, testimonials };
}
