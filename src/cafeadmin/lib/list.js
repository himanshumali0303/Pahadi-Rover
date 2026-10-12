// Pure, presentation-free list behaviour: search, exact-match filters and
// sorting. Kept out of components so it is trivially testable and reusable
// across cafes, categories and menu items.

function text(value) {
    return String(value ?? "").toLowerCase().trim();
}

function readField(item, field) {
    return typeof field === "function" ? field(item) : item[field];
}

/** Filters rows by a free-text query across one or more fields. */
export function searchRows(rows, query, fields) {
    const q = text(query);
    if (!q) return rows;
    return rows.filter((row) =>
        fields.some((field) => text(readField(row, field)).includes(q))
    );
}

/**
 * Applies exact-match filters. A filter value of undefined/""/"all" is ignored,
 * so callers can wire select controls directly to `filters`.
 */
export function filterRows(rows, filters) {
    const active = Object.entries(filters || {}).filter(
        ([, value]) => value != null && value !== "" && value !== "all"
    );
    if (active.length === 0) return rows;
    return rows.filter((row) =>
        active.every(([field, value]) => {
            const actual = readField(row, field);
            if (Array.isArray(actual)) return actual.includes(value);
            return String(actual) === String(value);
        })
    );
}

/**
 * Sorts a copy of `rows`. `sort = { field, dir: "asc"|"desc" }`. Values are
 * compared numerically when both parse as finite numbers, otherwise as
 * locale strings.
 */
export function sortRows(rows, sort) {
    if (!sort || !sort.field) return rows;
    const dir = sort.dir === "desc" ? -1 : 1;
    const field = sort.field;
    return [...rows].sort((a, b) => {
        const av = readField(a, field);
        const bv = readField(b, field);
        const na = Number(av);
        const nb = Number(bv);
        if (Number.isFinite(na) && Number.isFinite(nb)) {
            return (na - nb) * dir;
        }
        return String(av ?? "").localeCompare(String(bv ?? ""), undefined, {
            numeric: true,
            sensitivity: "base",
        }) * dir;
    });
}

/** search + filter + sort in one pass. */
export function queryRows(rows, { search = "", searchFields = [], filters, sort } = {}) {
    return sortRows(filterRows(searchRows(rows, search, searchFields), filters), sort);
}

/** Client-side pagination returning the page slice plus navigation metadata. */
export function paginate(rows, page = 1, pageSize = 10) {
    const total = rows.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const current = Math.min(Math.max(1, page), pageCount);
    const start = (current - 1) * pageSize;
    return {
        rows: rows.slice(start, start + pageSize),
        page: current,
        pageCount,
        total,
        from: total === 0 ? 0 : start + 1,
        to: Math.min(start + pageSize, total),
    };
}
