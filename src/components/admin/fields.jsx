// Form primitives for the admin area. The input/label classes are copied
// verbatim from the site's ContactForm so admin inputs are pixel-identical
// to the public forms: same 2px radius, border, focus ring and rose error
// treatment.

export const inputClasses =
  "w-full rounded-2xl border border-line bg-snow px-4 py-3 text-sm text-text placeholder:text-muted/60 transition-colors focus:border-pahadi focus:outline-none focus:ring-2 focus:ring-pahadi/25";

export const inputErrorClasses =
  "w-full rounded-2xl border border-rose-300 bg-snow px-4 py-3 text-sm text-text placeholder:text-muted/60 transition-colors focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200";

export const labelClasses = "mb-1.5 block text-sm font-medium text-text";

/**
 * Label + control + error/hint wrapper. The caller passes the control as
 * children (with its own `id`/`name`), matching ContactForm's structure.
 */
export function Field({ id, label, required = false, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className={labelClasses}>
        {label}
        {required ? <span className="text-cafe"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-medium text-rose-600"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {!error && hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
