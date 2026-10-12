/**
 * Horizontal toolbar for list screens: search/filters on the left, view or
 * bulk actions on the right. Wraps on narrow screens.
 */
export function Toolbar({ children, actions }) {
    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-snow p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">{children}</div>
            {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
    );
}
