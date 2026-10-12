import { PRICE_ON_REQUEST, priceDisplay } from "@/lib/price";

/**
 * Reusable price display. Shows "₹2,499 / night" only when the backend
 * provides BOTH a valid price and a known pricing unit; otherwise it shows a
 * neutral "Price on request" — a missing price is never rendered as zero.
 */
export function RoomPrice({ price, priceUnit, size = "md" }) {
  const display = priceDisplay({ price, priceUnit });
  const amountClass = size === "lg" ? "text-3xl" : "text-2xl";

  if (!display) {
    return (
      <p className="text-sm font-semibold text-muted">{PRICE_ON_REQUEST}</p>
    );
  }

  return (
    <p className="flex items-baseline gap-1.5">
      <span className={`font-display font-bold text-text ${amountClass}`}>
        {display.amount}
      </span>
      <span className="text-sm font-medium text-muted">{display.unit}</span>
    </p>
  );
}
