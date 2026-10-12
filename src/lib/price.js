// Price formatting — the single place Indian-locale currency formatting and
// pricing-unit labels live, so the display can be updated in one spot when the
// backend finalises its pricing schema (see src/api/schema.js ROOM_FIELDS).
//
// Rules enforced here (per the brief):
//   - Prices are shown in Indian locale: ₹2,499 (no decimals).
//   - `per_night` -> "/ night", `per_person` -> "/ person".
//   - The unit is NEVER inferred from the price or the room name.
//   - A missing price OR a missing/unknown unit yields NO price (the caller
//     shows "Price on request") — a missing value is never treated as zero.

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** "₹2,499" for a positive number; null when the value is absent or not a price. */
export function formatPrice(value) {
  if (value === null || value === undefined || value === "") return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  return inr.format(numeric);
}

/** "/ night" | "/ person" for a known unit; null otherwise. */
export function priceUnitLabel(unit) {
  if (unit === "per_night") return "/ night";
  if (unit === "per_person") return "/ person";
  return null;
}

/**
 * Resolves the full price display. Returns null unless BOTH a valid amount and
 * a known unit are present, so the UI can honestly fall back to "Price on
 * request" instead of showing a bare or guessed number.
 */
export function priceDisplay({ price, priceUnit } = {}) {
  const amount = formatPrice(price);
  const unit = priceUnitLabel(priceUnit);
  if (!amount || !unit) return null;
  return { amount, unit };
}

/** The label shown whenever pricing data is incomplete. */
export const PRICE_ON_REQUEST = "Price on request";
