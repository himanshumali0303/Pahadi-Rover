import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { SafeImage } from "@/components/admin/SafeImage";

/**
 * Image URL input with a live preview. The backend's image contract is
 * assumed to be a plain URL string (see src/api/schema.js) — no multipart
 * upload is attempted until the real field name/method is confirmed.
 */
export function ImageField({
  id,
  label = "Image URL",
  value,
  onChange,
  error,
  required = false,
  hint,
  previewClassName = "h-40 w-full object-cover rounded-2xl border border-line",
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <input
          id={id}
          name={id}
          type="url"
          required={required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://…"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={error ? inputErrorClasses : inputClasses}
        />
        {value ? (
          <div className="w-full shrink-0 sm:w-40">
            <SafeImage src={value} alt="Preview" className={previewClassName} />
          </div>
        ) : null}
      </div>
    </Field>
  );
}
