import { fromMinor, toMinor } from "../../lib/money.js";

export const ITEM_TYPE_OPTIONS = [
    { value: "food", label: "Food" },
    { value: "beverage", label: "Beverage" },
    { value: "other", label: "Other" },
];

export const ITEM_STATUS_OPTIONS = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

export const DIETARY_TAGS = [
    { value: "vegetarian", label: "Vegetarian" },
    { value: "vegan", label: "Vegan" },
    { value: "gluten-free", label: "Gluten-free" },
    { value: "contains-nuts", label: "Contains nuts" },
    { value: "spicy", label: "Spicy" },
    { value: "jain", label: "Jain" },
];

export function emptyMenuItem(currency = "INR") {
    return {
        categoryId: "",
        name: "",
        slug: "",
        shortDescription: "",
        description: "",
        image: "",
        price: "",
        compareAtPrice: "",
        currency,
        itemType: "food",
        dietaryTags: [],
        preparationTime: "",
        isAvailable: true,
        isFeatured: false,
        status: "active",
    };
}

export function itemToForm(item) {
    if (!item) return emptyMenuItem();
    return {
        categoryId: item.categoryId ?? "",
        name: item.name ?? "",
        slug: item.slug ?? "",
        shortDescription: item.shortDescription ?? "",
        description: item.description ?? "",
        image: item.image ?? "",
        price: fromMinor(item.price),
        compareAtPrice: item.compareAtPrice == null ? "" : fromMinor(item.compareAtPrice),
        currency: item.currency ?? "INR",
        itemType: ITEM_TYPE_OPTIONS.some((option) => option.value === item.itemType) ? item.itemType : "food",
        dietaryTags: Array.isArray(item.dietaryTags) ? [...item.dietaryTags] : [],
        preparationTime: item.preparationTime == null ? "" : String(item.preparationTime),
        isAvailable: item.isAvailable !== false,
        isFeatured: item.isFeatured === true,
        status: item.status === "inactive" ? "inactive" : "active",
    };
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateMenuItemForm(form) {
    const errors = {};
    if (!form.name.trim()) errors.name = "Give this item a name.";
    else if (form.name.trim().length < 2) errors.name = "Name looks too short.";
    if (!form.categoryId) errors.categoryId = "Choose a category.";
    const price = toMinor(form.price);
    if (!Number.isFinite(price) || price <= 0) errors.price = "Enter a price greater than zero.";
    if (form.compareAtPrice !== "" && form.compareAtPrice != null) {
        const compare = toMinor(form.compareAtPrice);
        if (!Number.isFinite(compare) || compare <= price) {
            errors.compareAtPrice = "Must be higher than the price.";
        }
    }
    if (form.preparationTime !== "" && form.preparationTime != null) {
        const minutes = Number(form.preparationTime);
        if (!Number.isFinite(minutes) || minutes < 0) errors.preparationTime = "Enter minutes (0 or more).";
    }
    if (form.slug.trim() && !SLUG_RE.test(form.slug.trim())) {
        errors.slug = "Lowercase letters, numbers and hyphens only.";
    }
    return errors;
}

/** Form (major units, strings) -> repository payload (integer minor units). */
export function itemToPayload(form, currency = "INR") {
    return {
        categoryId: form.categoryId,
        name: form.name.trim(),
        slug: form.slug.trim(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        image: form.image,
        price: toMinor(form.price),
        compareAtPrice:
            form.compareAtPrice === "" || form.compareAtPrice == null ? null : toMinor(form.compareAtPrice),
        currency: form.currency || currency,
        itemType: form.itemType,
        dietaryTags: form.dietaryTags,
        preparationTime:
            form.preparationTime === "" || form.preparationTime == null ? null : Math.trunc(Number(form.preparationTime)),
        isAvailable: form.isAvailable,
        isFeatured: form.isFeatured,
        status: form.status,
    };
}
