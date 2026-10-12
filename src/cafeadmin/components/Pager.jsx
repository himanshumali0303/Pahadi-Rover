/** Client-side pager. Renders nothing when everything fits on one page. */
export function Pager({ page, pageCount, total, from, to, onChange, label = "items" }) {
    if (pageCount <= 1) return null;
    return (
        <nav aria-label="Pagination" className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted">
                {from}–{to} of {total} {label}
            </p>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => onChange(page - 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-snow px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-40"
                >
                    Previous
                </button>
                <span className="px-1 text-sm font-medium text-muted">
                    Page {page} of {pageCount}
                </span>
                <button
                    type="button"
                    disabled={page >= pageCount}
                    onClick={() => onChange(page + 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-snow px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-40"
                >
                    Next
                </button>
            </div>
        </nav>
    );
}
