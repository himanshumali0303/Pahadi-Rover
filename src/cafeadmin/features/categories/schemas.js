export const CATEGORY_STATUS_OPTIONS = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

export function emptyCategory() {
    return {
        name: "",
        slug: "",
        description: "",
        image: "",
        status: "active",
    };
}

export function categoryToForm(category) {
    if (!category) return emptyCategory();
    return {
        name: category.name ?? "",
        slug: category.slug ?? "",
        description: category.description ?? "",
        image: category.image ?? "",
        status: category.status === "inactive" ? "inactive" : "active",
    };
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateCategoryForm(form) {
    const errors = {};
    if (!form.name.trim()) errors.name = "Give this category a name.";
    else if (form.name.trim().length < 2) errors.name = "Name looks too short.";
    if (form.slug.trim() && !SLUG_RE.test(form.slug.trim())) {
        errors.slug = "Lowercase letters, numbers and hyphens only.";
    }
    return errors;
}
