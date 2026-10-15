import { PRICE_ON_REQUEST, priceDisplay } from "@/lib/price";

/**
 * Reusable price display. Shows the backend price ("₹2,499", plus "/ night" or
 * "/ person" only when the unit is known). Falls back to a neutral "Price on
 * request" when there is no price — a missing price is never rendered as zero,
 * and a pricing unit is never inferred.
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
      {display.unit ? (
        <span className="text-sm font-medium text-muted">{display.unit}</span>
      ) : null}
    </p>
  );
}
