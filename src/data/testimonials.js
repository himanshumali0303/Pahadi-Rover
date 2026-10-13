// Sample reviews used to preview the layout. They are fictional — replace them
// with real guest feedback (and only then add `aggregateRating` to the JSON-LD,
// since publishing invented review markup breaks Google's review policy).
import { STORAGE_KEY } from "@/cafeadmin/data/mock/store.js";

export const testimonials = [
    {
        id: "t-1",
        name: "Ananya Sharma",
        location: "New Delhi",
        quote: "We came for two nights and ended up extending by one. The room was quiet, the view was unreal, and the chai downstairs is now something I think about weekly.",
        rating: 5,
        context: "Stayed with family",
    },
    {
        id: "t-2",
        name: "Rohan Mehta",
        location: "Bengaluru",
        quote: "Perfect stop on our drive to Manali. Clean rooms, genuinely good coffee, and they let us keep our bags while we went walking. No fuss at all.",
        rating: 5,
        context: "Stayed for a night",
    },
    {
        id: "t-3",
        name: "Priya & Amit Nair",
        location: "Chandigarh",
        quote: "Booked the family stay for six of us. Plenty of space, the food was fresh and simple, and the staff made the kids feel at home. We are already planning to return.",
        rating: 5,
        context: "Group of six",
    },
    {
        id: "t-4",
        name: "Karan Thakur",
        location: "Delhi",
        quote: "The slow pace is the whole point. No loud music, no rush — just hills, good food and a comfortable bed. Exactly what I needed after a long week.",
        rating: 4,
        context: "Stayed solo",
    },
    {
        id: "t-5",
        name: "Meera Joshi",
        location: "Pune",
        quote: "The Siddu was the highlight of our trip. Ask for it if you have not had it before. Staff is warm and the location is beautiful.",
        rating: 5,
        context: "Visited the café",
    },
    {
        id: "t-6",
        name: "Vikram Singh",
        location: "Chandigarh",
        quote: "Great for a long weekend with friends. Rooms are comfortable and honest — nothing fancy, just done well. Good Wi-Fi too, which mattered for us.",
        rating: 4,
        context: "Stayed with friends",
    },
];
export function getTestimonialRating(item) {
    return item.rating ?? 5;
}

/**
 * Bridge to the Cafe Management panel's mock store.
 *
 * The panel persists mock data under `cafeadmin.db.v1` (localStorage). Reading
 * the same key lets reviews the owner adds there show up on the public site
 * without a backend, which is the whole point of mock mode.
 *
 * Scope: this only crosses over in the panel's MOCK mode. In API mode the panel
 * writes to `VITE_CAFE_API_BASE_URL/testimonials`, so for those edits to appear
 * publicly, point the public site's `VITE_API_BASE_URL` at the same backend
 * (and route its `/testimonials` resource).
 *
 * The stored array is authoritative once it exists (even when empty): an owner
 * who deletes every review should not silently fall back to the samples below.
 * Only a browser that has never run the panel falls back to the samples.
 */
function readStoredTestimonials() {
    if (typeof window === "undefined" || !window.localStorage) return null;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.testimonials)) return null;
        return parsed.testimonials;
    } catch {
        return null;
    }
}

function toPublicTestimonial(record) {
    const rating = Number(record?.rating);
    return {
        id: record?.id,
        name: record?.name ?? "",
        location: record?.location ?? "",
        quote: record?.quote ?? "",
        rating: Number.isFinite(rating) && rating >= 1 ? Math.min(5, Math.round(rating)) : 5,
        context: record?.context ?? "",
    };
}

/** Testimonials to render publicly, plus whether they came from the panel. */
export function getPublishedTestimonials() {
    const stored = readStoredTestimonials();
    if (!stored) return { items: testimonials, fromAdmin: false };
    return { items: stored.map(toPublicTestimonial), fromAdmin: true };
}
