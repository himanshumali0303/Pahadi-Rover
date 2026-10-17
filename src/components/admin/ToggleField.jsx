/**
 * Accessible on/off switch for the backend's `is_active` / `is_available`
 * booleans. Rendered as a role="switch" button so it works with mouse and
 * keyboard alike.
 */
export function ToggleField({ id, label, checked, onChange, hint }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-snow px-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium text-text">
          {label}
        </label>
        {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi ${
          checked ? "bg-pahadi" : "bg-ink/15"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-snow shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
