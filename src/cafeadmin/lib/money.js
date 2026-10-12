// Prices are stored as INTEGER MINOR UNITS (paise) to avoid floating-point
// drift. The UI shows/accepts major units and converts at the edges.

export const DEFAULT_CURRENCY = "INR";

/** "249.50" | "₹249.50" | 249.5 -> 24950 (minor units). NaN when unusable. */
export function toMinor(input) {
    if (input === "" || input == null) return NaN;
    const cleaned = String(input).replace(/[^0-9.-]/g, "");
    if (!cleaned || cleaned === "." || cleaned === "-") return NaN;
    const value = Number(cleaned);
    if (!Number.isFinite(value)) return NaN;
    return Math.round(value * 100);
}

/** 24950 -> "249.5" (compact, for prefilling editable inputs). */
export function fromMinor(minor) {
    if (minor == null || minor === "") return "";
    const value = Number(minor) / 100;
    if (!Number.isFinite(value)) return "";
    return String(value);
}

/** The symbol for a currency code (e.g. "INR" -> "₹"), or the code itself. */
export function currencySymbol(currency = DEFAULT_CURRENCY) {
    try {
        const parts = new Intl.NumberFormat("en-IN", { style: "currency", currency }).formatToParts(0);
        const symbol = parts.find((part) => part.type === "currency")?.value;
        return symbol || currency;
    } catch {
        return currency;
    }
}

/** 24950 -> "₹249.50" for display. Falls back to a plain string. */
export function formatMoney(minor, currency = DEFAULT_CURRENCY) {
    const value = (Number(minor) || 0) / 100;
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: currency || DEFAULT_CURRENCY,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(value);
    } catch {
        return `${currency || ""} ${value.toFixed(2)}`.trim();
    }
}
