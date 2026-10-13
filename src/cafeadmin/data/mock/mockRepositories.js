// Mock repository implementation. Mirrors the interface documented in
// src/cafeadmin/data/repositories.js one-for-one, so pages can't tell mock
// from API. All relationship + uniqueness rules live here (and are enforced by
// the API implementation too), keeping data integrity independent of the UI.

import { MOCK_LATENCY } from "../../config/env.js";
import { createId } from "../../lib/id.js";
import { slugify, isSlug, uniqueSlug } from "../../lib/slug.js";
import { toMinor } from "../../lib/money.js";
import { ConflictError, NotFoundError, ValidationError } from "../errors.js";
import { readDatabase, writeDatabase } from "./store.js";

let latency = Number.isFinite(MOCK_LATENCY) ? MOCK_LATENCY : 250;

/** Tests set this to 0 for deterministic speed. */
export function setMockLatency(ms) {
    latency = Math.max(0, Number(ms) || 0);
}

function delay() {
    return latency > 0 ? new Promise((resolve) => setTimeout(resolve, latency)) : Promise.resolve();
}

function clone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
}

function now() {
    return new Date().toISOString();
}

function clean(value) {
    return String(value ?? "").trim();
}

function validPhone(value) {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ITEM_TYPES = ["food", "beverage", "other"];

function normalizeMinor(value) {
    if (value === "" || value == null) return NaN;
    if (typeof value === "number") return Math.round(value);
    return toMinor(value);
}

// ---------------------------------------------------------------------------
// Cafes
// ---------------------------------------------------------------------------

function normalizeCafe(input = {}) {
    return {
        name: clean(input.name),
        slug: clean(input.slug),
        description: clean(input.description),
        logo: clean(input.logo),
        address: clean(input.address),
        phone: clean(input.phone),
        email: clean(input.email),
        openingHours: clean(input.openingHours),
        currency: clean(input.currency).toUpperCase() || "INR",
        timezone: clean(input.timezone),
        status: input.status === "inactive" ? "inactive" : "active",
    };
}

function validateCafe(data) {
    const errors = {};
    if (!data.name) errors.name = "Name is required.";
    else if (data.name.length < 2) errors.name = "Name looks too short.";
    if (data.slug && !isSlug(data.slug)) {
        errors.slug = "Slug may only contain lowercase letters, numbers and hyphens.";
    }
    if (data.email && !EMAIL_RE.test(data.email)) errors.email = "Enter a valid email address.";
    if (data.phone && !validPhone(data.phone)) errors.phone = "Enter a valid phone number.";
    if (data.currency && !/^[A-Z]{3}$/.test(data.currency)) errors.currency = "Use a 3-letter code (e.g. INR).";
    return errors;
}

const cafes = {
    async list() {
        await delay();
        const db = readDatabase();
        return clone(db.cafes).sort((a, b) => a.name.localeCompare(b.name));
    },

    async get(id) {
        await delay();
        const db = readDatabase();
        const cafe = db.cafes.find((c) => c.id === id);
        if (!cafe) throw new NotFoundError("That cafe could not be found.");
        return clone(cafe);
    },

    async create(input) {
        await delay();
        const db = readDatabase();
        const data = normalizeCafe(input);
        const errors = validateCafe(data);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        data.slug = uniqueSlug(data.slug || slugify(data.name), (s) => db.cafes.some((c) => c.slug === s));
        const stamp = now();
        const cafe = { id: createId("cafe"), ...data, createdAt: stamp, updatedAt: stamp };
        db.cafes.push(cafe);
        writeDatabase(db);
        return clone(cafe);
    },

    async update(id, input) {
        await delay();
        const db = readDatabase();
        const existing = db.cafes.find((c) => c.id === id);
        if (!existing) throw new NotFoundError("That cafe could not be found.");
        const data = normalizeCafe({ ...existing, ...input });
        const errors = validateCafe(data);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        data.slug = uniqueSlug(data.slug || slugify(data.name), (s) => db.cafes.some((c) => c.slug === s && c.id !== id));
        Object.assign(existing, data, { updatedAt: now() });
        writeDatabase(db);
        return clone(existing);
    },

    async remove(id) {
        await delay();
        const db = readDatabase();
        const index = db.cafes.findIndex((c) => c.id === id);
        if (index === -1) throw new NotFoundError("That cafe could not be found.");
        const categoryCount = db.categories.filter((c) => c.cafeId === id).length;
        const itemCount = db.menuItems.filter((i) => i.cafeId === id).length;
        if (categoryCount > 0 || itemCount > 0) {
            throw new ConflictError(
                `This cafe still owns ${categoryCount} categor${categoryCount === 1 ? "y" : "ies"} and ${itemCount} menu item${itemCount === 1 ? "" : "s"}. Remove them before deleting the cafe.`,
                { categoryCount, itemCount }
            );
        }
        db.cafes.splice(index, 1);
        writeDatabase(db);
        return true;
    },
};

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

function normalizeCategory(input = {}) {
    const order = input.displayOrder;
    return {
        name: clean(input.name),
        slug: clean(input.slug),
        description: clean(input.description),
        image: clean(input.image),
        status: input.status === "inactive" ? "inactive" : "active",
        displayOrder: order === "" || order == null ? null : Math.max(0, Math.trunc(Number(order) || 0)),
    };
}

function assertCafe(db, cafeId) {
    const cafe = db.cafes.find((c) => c.id === cafeId);
    if (!cafe) throw new ValidationError({ cafeId: "Select a valid cafe before continuing." });
    return cafe;
}

function validateCategory(data, db, cafeId, id) {
    const errors = {};
    if (!data.name) errors.name = "Name is required.";
    else if (data.name.length < 2) errors.name = "Name looks too short.";
    else if (
        db.categories.some(
            (c) => c.cafeId === cafeId && c.id !== id && c.name.toLowerCase() === data.name.toLowerCase()
        )
    ) {
        errors.name = "A category with this name already exists for this cafe.";
    }
    if (data.slug && !isSlug(data.slug)) {
        errors.slug = "Slug may only contain lowercase letters, numbers and hyphens.";
    }
    return errors;
}

const categories = {
    async list({ cafeId } = {}) {
        await delay();
        const db = readDatabase();
        const rows = cafeId ? db.categories.filter((c) => c.cafeId === cafeId) : db.categories;
        return clone(rows).sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
    },

    async get(id) {
        await delay();
        const db = readDatabase();
        const category = db.categories.find((c) => c.id === id);
        if (!category) throw new NotFoundError("That category could not be found.");
        return clone(category);
    },

    async create(input) {
        await delay();
        const db = readDatabase();
        const cafeId = clean(input.cafeId);
        assertCafe(db, cafeId);
        const data = normalizeCategory(input);
        const errors = validateCategory(data, db, cafeId, null);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        data.slug = uniqueSlug(data.slug || slugify(data.name), (s) =>
            db.categories.some((c) => c.cafeId === cafeId && c.slug === s)
        );
        if (data.displayOrder == null) {
            data.displayOrder = db.categories.filter((c) => c.cafeId === cafeId).length;
        }
        const stamp = now();
        const category = { id: createId("cat"), cafeId, ...data, createdAt: stamp, updatedAt: stamp };
        db.categories.push(category);
        writeDatabase(db);
        return clone(category);
    },

    async update(id, input) {
        await delay();
        const db = readDatabase();
        const existing = db.categories.find((c) => c.id === id);
        if (!existing) throw new NotFoundError("That category could not be found.");
        const data = normalizeCategory({ ...existing, ...input });
        const errors = validateCategory(data, db, existing.cafeId, id);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        data.slug = uniqueSlug(data.slug || slugify(data.name), (s) =>
            db.categories.some((c) => c.cafeId === existing.cafeId && c.slug === s && c.id !== id)
        );
        if (data.displayOrder == null) data.displayOrder = existing.displayOrder;
        Object.assign(existing, data, { updatedAt: now() });
        writeDatabase(db);
        return clone(existing);
    },

    async remove(id) {
        await delay();
        const db = readDatabase();
        const index = db.categories.findIndex((c) => c.id === id);
        if (index === -1) throw new NotFoundError("That category could not be found.");
        const count = db.menuItems.filter((i) => i.categoryId === id).length;
        if (count > 0) {
            throw new ConflictError(
                `This category still has ${count} menu item${count === 1 ? "" : "s"}. Reassign or remove them before deleting it.`,
                { count }
            );
        }
        db.categories.splice(index, 1);
        writeDatabase(db);
        return true;
    },

    /** Persists a new order for a cafe's categories. `orderedIds` = full list. */
    async reorder(cafeId, orderedIds) {
        await delay();
        const db = readDatabase();
        const ownedIds = db.categories.filter((c) => c.cafeId === cafeId).map((c) => c.id);
        const unique = new Set(orderedIds);
        const valid =
            orderedIds.length === ownedIds.length &&
            unique.size === orderedIds.length &&
            orderedIds.every((id) => ownedIds.includes(id));
        if (!valid) {
            throw new ValidationError({ order: "The new order must list exactly this cafe's categories." });
        }
        const stamp = now();
        orderedIds.forEach((id, index) => {
            const category = db.categories.find((c) => c.id === id);
            if (category) {
                category.displayOrder = index;
                category.updatedAt = stamp;
            }
        });
        writeDatabase(db);
        return clone(
            db.categories
                .filter((c) => c.cafeId === cafeId)
                .sort((a, b) => a.displayOrder - b.displayOrder)
        );
    },
};

// ---------------------------------------------------------------------------
// Menu items
// ---------------------------------------------------------------------------

function normalizeMenuItem(input = {}) {
    const order = input.displayOrder;
    return {
        categoryId: clean(input.categoryId),
        name: clean(input.name),
        slug: clean(input.slug),
        shortDescription: clean(input.shortDescription),
        description: clean(input.description),
        image: clean(input.image),
        price: normalizeMinor(input.price),
        compareAtPrice:
            input.compareAtPrice === "" || input.compareAtPrice == null
                ? null
                : normalizeMinor(input.compareAtPrice),
        currency: clean(input.currency).toUpperCase() || "INR",
        itemType: ITEM_TYPES.includes(input.itemType) ? input.itemType : "food",
        dietaryTags: Array.isArray(input.dietaryTags) ? input.dietaryTags.map(clean).filter(Boolean) : [],
        preparationTime:
            input.preparationTime === "" || input.preparationTime == null
                ? null
                : Math.max(0, Math.trunc(Number(input.preparationTime) || 0)),
        isAvailable: input.isAvailable !== false,
        isFeatured: input.isFeatured === true,
        status: input.status === "inactive" ? "inactive" : "active",
        displayOrder: order === "" || order == null ? null : Math.max(0, Math.trunc(Number(order) || 0)),
    };
}

function validateMenuItem(data, db, cafeId) {
    const errors = {};
    if (!data.name) errors.name = "Name is required.";
    else if (data.name.length < 2) errors.name = "Name looks too short.";
    if (data.slug && !isSlug(data.slug)) {
        errors.slug = "Slug may only contain lowercase letters, numbers and hyphens.";
    }
    if (!data.categoryId) {
        errors.categoryId = "Choose a category.";
    } else {
        const category = db.categories.find((c) => c.id === data.categoryId);
        if (!category) errors.categoryId = "That category no longer exists.";
        else if (category.cafeId !== cafeId) errors.categoryId = "That category belongs to a different cafe.";
    }
    if (!Number.isFinite(data.price) || data.price <= 0) errors.price = "Enter a price greater than zero.";
    if (data.compareAtPrice != null && data.compareAtPrice <= data.price) {
        errors.compareAtPrice = "Compare-at price must be higher than the price.";
    }
    return errors;
}

const menuItems = {
    async list({ cafeId, categoryId } = {}) {
        await delay();
        const db = readDatabase();
        let rows = db.menuItems;
        if (cafeId) rows = rows.filter((i) => i.cafeId === cafeId);
        if (categoryId) rows = rows.filter((i) => i.categoryId === categoryId);
        return clone(rows).sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
    },

    async get(id) {
        await delay();
        const db = readDatabase();
        const item = db.menuItems.find((i) => i.id === id);
        if (!item) throw new NotFoundError("That menu item could not be found.");
        return clone(item);
    },

    async create(input) {
        await delay();
        const db = readDatabase();
        const cafeId = clean(input.cafeId);
        assertCafe(db, cafeId);
        const data = normalizeMenuItem(input);
        const errors = validateMenuItem(data, db, cafeId);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        data.slug = uniqueSlug(data.slug || slugify(data.name), (s) =>
            db.menuItems.some((i) => i.cafeId === cafeId && i.slug === s)
        );
        if (data.displayOrder == null) data.displayOrder = db.menuItems.filter((i) => i.cafeId === cafeId).length;
        const stamp = now();
        const item = { id: createId("item"), cafeId, ...data, createdAt: stamp, updatedAt: stamp };
        db.menuItems.push(item);
        writeDatabase(db);
        return clone(item);
    },

    async update(id, input) {
        await delay();
        const db = readDatabase();
        const existing = db.menuItems.find((i) => i.id === id);
        if (!existing) throw new NotFoundError("That menu item could not be found.");
        const data = normalizeMenuItem({ ...existing, ...input });
        const errors = validateMenuItem(data, db, existing.cafeId);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        data.slug = uniqueSlug(data.slug || slugify(data.name), (s) =>
            db.menuItems.some((i) => i.cafeId === existing.cafeId && i.slug === s && i.id !== id)
        );
        if (data.displayOrder == null) data.displayOrder = existing.displayOrder;
        Object.assign(existing, data, { updatedAt: now() });
        writeDatabase(db);
        return clone(existing);
    },

    async remove(id) {
        await delay();
        const db = readDatabase();
        const index = db.menuItems.findIndex((i) => i.id === id);
        if (index === -1) throw new NotFoundError("That menu item could not be found.");
        db.menuItems.splice(index, 1);
        writeDatabase(db);
        return true;
    },
};

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------

function normalizeTestimonial(input = {}) {
    const rating = Number(input.rating);
    return {
        name: clean(input.name),
        location: clean(input.location),
        quote: clean(input.quote),
        rating: Number.isFinite(rating) ? Math.min(5, Math.max(1, Math.round(rating))) : 5,
        context: clean(input.context),
    };
}

function validateTestimonial(data) {
    const errors = {};
    if (!data.name) errors.name = "Name is required.";
    else if (data.name.length < 2) errors.name = "Name looks too short.";
    if (!data.quote) errors.quote = "A review is required.";
    else if (data.quote.length < 10) errors.quote = "The review looks too short.";
    return errors;
}

const testimonials = {
    async list() {
        await delay();
        const db = readDatabase();
        return clone(db.testimonials).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    },

    async get(id) {
        await delay();
        const db = readDatabase();
        const testimonial = db.testimonials.find((t) => t.id === id);
        if (!testimonial) throw new NotFoundError("That testimonial could not be found.");
        return clone(testimonial);
    },

    async create(input) {
        await delay();
        const db = readDatabase();
        const data = normalizeTestimonial(input);
        const errors = validateTestimonial(data);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        const stamp = now();
        const testimonial = { id: createId("test"), ...data, createdAt: stamp, updatedAt: stamp };
        db.testimonials.push(testimonial);
        writeDatabase(db);
        return clone(testimonial);
    },

    async update(id, input) {
        await delay();
        const db = readDatabase();
        const existing = db.testimonials.find((t) => t.id === id);
        if (!existing) throw new NotFoundError("That testimonial could not be found.");
        const data = normalizeTestimonial({ ...existing, ...input });
        const errors = validateTestimonial(data);
        if (Object.keys(errors).length) throw new ValidationError(errors);
        Object.assign(existing, data, { updatedAt: now() });
        writeDatabase(db);
        return clone(existing);
    },

    async remove(id) {
        await delay();
        const db = readDatabase();
        const index = db.testimonials.findIndex((t) => t.id === id);
        if (index === -1) throw new NotFoundError("That testimonial could not be found.");
        db.testimonials.splice(index, 1);
        writeDatabase(db);
        return true;
    },
};

export function createMockRepositories() {
    return { cafes, categories, menuItems, testimonials };
}
