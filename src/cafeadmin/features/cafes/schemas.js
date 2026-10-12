export const CAFE_STATUS_OPTIONS = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

export const CURRENCY_OPTIONS = ["INR", "USD", "EUR", "GBP", "AED", "NPR"];

export function emptyCafe() {
    return {
        name: "",
        slug: "",
        description: "",
        logo: "",
        address: "",
        phone: "",
        email: "",
        openingHours: "",
        currency: "INR",
        timezone: "",
        status: "active",
    };
}

export function cafeToForm(cafe) {
    if (!cafe) return emptyCafe();
    return {
        name: cafe.name ?? "",
        slug: cafe.slug ?? "",
        description: cafe.description ?? "",
        logo: cafe.logo ?? "",
        address: cafe.address ?? "",
        phone: cafe.phone ?? "",
        email: cafe.email ?? "",
        openingHours: cafe.openingHours ?? "",
        currency: cafe.currency ?? "INR",
        timezone: cafe.timezone ?? "",
        status: cafe.status === "inactive" ? "inactive" : "active",
    };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateCafeForm(form) {
    const errors = {};
    if (!form.name.trim()) errors.name = "Give this cafe a name.";
    else if (form.name.trim().length < 2) errors.name = "Name looks too short.";
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) {
        errors.email = "Enter a valid email address.";
    }
    if (form.phone.trim() && form.phone.replace(/\D/g, "").length < 7) {
        errors.phone = "Enter a valid phone number.";
    }
    if (form.currency.trim() && !/^[A-Za-z]{3}$/.test(form.currency.trim())) {
        errors.currency = "Use a 3-letter code, e.g. INR.";
    }
    if (form.slug.trim() && !SLUG_RE.test(form.slug.trim())) {
        errors.slug = "Lowercase letters, numbers and hyphens only.";
    }
    return errors;
}
