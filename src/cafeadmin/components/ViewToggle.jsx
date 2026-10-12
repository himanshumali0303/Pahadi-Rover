import { LayoutGrid, List } from "lucide-react";

const OPTIONS = [
    { value: "grid", label: "Grid view", icon: LayoutGrid },
    { value: "list", label: "List view", icon: List },
];

/** Grid/list switch used by list screens that support both layouts. */
export function ViewToggle({ value, onChange }) {
    return (
        <div
            role="group"
            aria-label="Layout"
            className="inline-flex items-center gap-1 rounded-xl border border-line bg-snow p-1"
        >
            {OPTIONS.map((option) => {
                const Icon = option.icon;
                const isActive = value === option.value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        aria-pressed={isActive}
                        aria-label={option.label}
                        title={option.label}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi ${
                            isActive ? "bg-pahadi/10 text-pahadi" : "text-muted hover:bg-ink/5 hover:text-text"
                        }`}
                    >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                    </button>
                );
            })}
        </div>
    );
}
