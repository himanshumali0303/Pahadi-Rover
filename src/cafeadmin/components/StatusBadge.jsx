const TONES = {
    active: "border-pahadi/25 bg-pahadi/10 text-pahadi",
    inactive: "border-line bg-mist text-muted",
};

/** Small pill for record status (active / inactive). */
export function StatusBadge({ status }) {
    const value = status === "inactive" ? "inactive" : "active";
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${TONES[value]}`}
        >
            {value}
        </span>
    );
}
