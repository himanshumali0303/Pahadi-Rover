import { ChevronDownIcon } from "@/components/Icons";

/**
 * Prev/next pager for paginated DRF list responses. Renders nothing when the
 * backend returned a plain array (no pagination in play).
 */
export function Pagination({ page, count, next, previous, onChange, label = "items" }) {
  if (!next && !previous) return null;
  const from = (page - 1) * 20 + 1;
  const to = next ? page * 20 : count || page * 20;
  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
      <p className="text-sm text-muted">
        {count ? `${from}–${to} of ${count} ${label}` : `Page ${page}`}
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          disabled={!previous}
          onClick={() => onChange(page - 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-snow px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-40 disabled:hover:border-line disabled:hover:text-text"
        >
          <ChevronDownIcon className="h-4 w-4 rotate-90" />
          Previous
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => onChange(page + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-snow px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-40 disabled:hover:border-line disabled:hover:text-text"
        >
          Next
          <ChevronDownIcon className="h-4 w-4 -rotate-90" />
        </button>
      </div>
    </nav>
  );
}
