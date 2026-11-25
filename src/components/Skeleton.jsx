/**
 * Neutral shimmer placeholder used by every loading state in the app.
 *
 * The look lives in the `.skeleton` utility (see src/styles/globals.css): a
 * light-grey surface with a soft sweeping sheen. That class deliberately does
 * not set `position`, so this wrapper adds `relative` — which the ::after sheen
 * needs — and hides itself from assistive tech.
 *
 * Shape it with the usual sizing/rounded utilities:
 *   <Skeleton className="h-4 w-2/3 rounded-full" />
 *   <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
 *
 * For an overlay that must fill an existing positioned box, skip the component
 * and use the raw class instead (`className="skeleton absolute inset-0"`) so the
 * two `position` values never clash.
 */
export function Skeleton({ className = "", ...rest }) {
  return <div className={`skeleton relative ${className}`} aria-hidden="true" {...rest} />;
}
