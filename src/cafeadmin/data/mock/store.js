// Persistence for mock mode. A tiny adapter wraps localStorage in the browser
// and an in-memory Map everywhere else (SSR / Node tests). The whole app talks
// to repositories, never to this module directly.

import { createSeedDatabase, createSeedTestimonials } from "./seed.js";

const STORAGE_KEY = "cafeadmin.db.v1";

export function createMemoryAdapter() {
    const map = new Map();
    return {
        getItem: (key) => (map.has(key) ? map.get(key) : null),
        setItem: (key, value) => {
            map.set(key, String(value));
        },
        removeItem: (key) => {
            map.delete(key);
        },
    };
}

function createDefaultAdapter() {
    try {
        if (typeof window !== "undefined" && window.localStorage) {
            const ls = window.localStorage;
            // Touch the key so a disabled/blocked storage throws here, not later.
            ls.getItem(STORAGE_KEY);
            return {
                getItem: (key) => ls.getItem(key),
                setItem: (key, value) => ls.setItem(key, value),
                removeItem: (key) => ls.removeItem(key),
            };
        }
    } catch {
        // Private mode / storage disabled — fall through to memory.
    }
    return createMemoryAdapter();
}

let adapter = createDefaultAdapter();

/** Swap the storage backend (tests use a memory adapter for isolation). */
export function setStorageAdapter(next) {
    adapter = next || createMemoryAdapter();
}

export function readDatabase() {
    const raw = adapter.getItem(STORAGE_KEY);
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.cafes) && Array.isArray(parsed.categories) && Array.isArray(parsed.menuItems)) {
                // Migrate databases written before testimonials existed: seed them
                // so the owner sees edit-ready samples instead of an empty page.
                if (!Array.isArray(parsed.testimonials)) {
                    parsed.testimonials = createSeedTestimonials();
                }
                return parsed;
            }
        } catch {
            // Corrupt payload — fall back to a fresh seed rather than crashing.
        }
    }
    const seeded = createSeedDatabase();
    adapter.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
}

export function writeDatabase(db) {
    adapter.setItem(STORAGE_KEY, JSON.stringify(db));
}

/** Restore the bundled sample data (used by the panel's "reset" affordance). */
export function resetDatabase() {
    const seeded = createSeedDatabase();
    adapter.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
}

export function clearDatabase() {
    adapter.removeItem(STORAGE_KEY);
}

export { STORAGE_KEY };
