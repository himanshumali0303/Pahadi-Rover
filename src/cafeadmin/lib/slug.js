/**
 * URL-safe slug from an arbitrary label. ASCII-folded, lowercased, hyphenated.
 * Shared by cafes, categories and menu items.
 */
export function slugify(value) {
    return String(value ?? "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

/** True when the value is already a clean slug. */
export function isSlug(value) {
    return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

/**
 * Returns `base` if free, otherwise `base-2`, `base-3`, … The caller supplies
 * `isTaken(candidate)` so uniqueness can be scoped (global for cafes, per-cafe
 * for categories and items).
 */
export function uniqueSlug(base, isTaken) {
    const root = base || "item";
    if (!isTaken(root)) return root;
    let n = 2;
    while (isTaken(`${root}-${n}`)) n += 1;
    return `${root}-${n}`;
}
