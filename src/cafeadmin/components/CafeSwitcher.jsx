import { Store } from "lucide-react";
import { useCafes } from "../contexts/cafe-context.js";

/**
 * Switches the cafe that Categories and Menu Items are scoped to. Reads/writes
 * the shared cafe context directly. Two visual variants: `dark` (default, for
 * the ink sidebar) and `light` (for the snow top header).
 */
export function CafeSwitcher({ variant = "dark" }) {
    const { cafes, selectedCafeId, setSelectedCafeId, loading } = useCafes();
    const light = variant === "light";

    if (loading) {
        return <div className={`h-10 w-44 animate-pulse rounded-xl ${light ? "bg-ink/10" : "bg-ink-inverse/10"}`} aria-hidden="true" />;
    }

    if (cafes.length === 0) {
        return (
            <p className={`rounded-xl border px-3 py-2 text-xs font-medium ${light ? "border-line text-muted" : "border-ink-inverse/15 text-ink-inverse/60"}`}>
                No cafes yet — add one first.
            </p>
        );
    }

    return (
        <label className={`block ${light ? "w-full max-w-xs" : ""}`}>
            <span className={`mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] ${light ? "text-muted" : "text-ink-inverse/50"}`}>
                <Store className="h-3.5 w-3.5" aria-hidden="true" /> Active cafe
            </span>
            <select
                value={selectedCafeId}
                onChange={(event) => setSelectedCafeId(event.target.value)}
                className={`w-full rounded-xl border px-3 py-2.5 text-sm font-semibold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe ${
                    light
                        ? "border-line bg-snow text-text"
                        : "border-ink-inverse/15 bg-ink-inverse/5 text-ink-inverse"
                }`}
            >
                {cafes.map((cafe) => (
                    <option key={cafe.id} value={cafe.id} className="text-text">
                        {cafe.name}
                    </option>
                ))}
            </select>
        </label>
    );
}
