/**
 * Compact metric card for the dashboard. `icon` is a lucide component.
 */
export function StatCard({ icon: Icon, label, value, hint }) {
    return (
        <div className="rounded-3xl border border-line bg-snow p-5 shadow-sm">
            <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-pahadi/10 text-pahadi">
                    {Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : null}
                </span>
                <p className="text-sm font-medium text-muted">{label}</p>
            </div>
            <p className="mt-4 font-display text-3xl font-bold tracking-tight text-text">{value}</p>
            {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
        </div>
    );
}
