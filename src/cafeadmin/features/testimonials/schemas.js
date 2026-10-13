export const MAX_RATING = 5;

export const RATING_FILTERS = [
    { value: "all", label: "All ratings" },
    { value: "5", label: "5 stars" },
    { value: "4", label: "4 stars" },
    { value: "3", label: "3 stars" },
    { value: "2", label: "2 stars" },
    { value: "1", label: "1 star" },
];

export const SORT_OPTIONS = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "rating-desc", label: "Rating (high → low)" },
    { value: "rating-asc", label: "Rating (low → high)" },
    { value: "name", label: "Name (A–Z)" },
];

export const SORT_CONFIG = {
    newest: { field: "createdAt", dir: "desc" },
    oldest: { field: "createdAt", dir: "asc" },
    "rating-desc": { field: "rating", dir: "desc" },
    "rating-asc": { field: "rating", dir: "asc" },
    name: { field: "name" },
};

// Suggested "stay description" values. The field is free-text (a datalist), so
// the owner can always type their own.
export const STAY_CONTEXT_SUGGESTIONS = [
    "Stayed for a night",
    "Stayed with family",
    "Stayed solo",
    "Group of six",
    "Stayed with friends",
    "Visited the café",
    "Weekend getaway",
    "Long weekend stay",
];

export function emptyTestimonial() {
    return { name: "", location: "", quote: "", rating: MAX_RATING, context: "" };
}

export function testimonialToForm(testimonial) {
    if (!testimonial) return emptyTestimonial();
    const rating = Math.round(Number(testimonial.rating));
    return {
        name: testimonial.name ?? "",
        location: testimonial.location ?? "",
        quote: testimonial.quote ?? "",
        rating: Number.isFinite(rating) && rating >= 1 ? Math.min(MAX_RATING, rating) : MAX_RATING,
        context: testimonial.context ?? "",
    };
}

export function validateTestimonialForm(form) {
    const errors = {};
    if (!form.name.trim()) errors.name = "Enter the guest's name.";
    else if (form.name.trim().length < 2) errors.name = "Name looks too short.";

    if (!form.quote.trim()) errors.quote = "Write the guest's review.";
    else if (form.quote.trim().length < 10) errors.quote = "The review looks too short.";

    const rating = Number(form.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > MAX_RATING) {
        errors.rating = `Choose a rating between 1 and ${MAX_RATING}.`;
    }
    return errors;
}

export function testimonialToPayload(form) {
    return {
        name: form.name.trim(),
        location: form.location.trim(),
        quote: form.quote.trim(),
        rating: Number(form.rating),
        context: form.context.trim(),
    };
}
