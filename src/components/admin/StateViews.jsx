import { Loader2 } from "lucide-react";
import { Button } from "@/components/Button";

/** Centred loading state with the site's spinner treatment. */
export function LoadingState({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-3xl border border-line bg-snow py-16 text-muted" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-pahadi" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

/** Error state with an optional retry action — never silently swallowed. */
export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-12 text-center" role="alert">
      <p className="text-sm font-medium text-rose-700">
        {message || "Something went wrong. Please try again."}
      </p>
      {onRetry ? (
        <div className="mt-5 flex justify-center">
          <Button variant="outline" onClick={onRetry} className="text-rose-700">
            Try again
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/** Empty state with a short explanation and an optional primary action. */
export function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-line-strong bg-snow px-6 py-16 text-center">
      <p className="font-display text-lg font-semibold text-text">{title}</p>
      {message ? <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{message}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
