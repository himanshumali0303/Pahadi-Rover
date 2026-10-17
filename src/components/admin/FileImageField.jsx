import { useEffect, useMemo } from "react";
import { Field } from "@/components/admin/fields";
import { SafeImage } from "@/components/admin/SafeImage";

const fileInputClasses =
  "block w-full cursor-pointer rounded-2xl border border-line bg-snow px-4 py-3 text-sm text-text file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-pahadi file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-snow focus:border-pahadi focus:outline-none focus:ring-2 focus:ring-pahadi/25";

const fileInputErrorClasses =
  "block w-full cursor-pointer rounded-2xl border border-rose-300 bg-snow px-4 py-3 text-sm text-text file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-pahadi file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-snow focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200";

/**
 * File-upload input for DRF ImageField writes. Shows the currently saved image
 * (existingUrl) or a local preview of the newly chosen file. On edit, leaving
 * the input untouched keeps the stored image — only a chosen file is uploaded.
 */
export function FileImageField({
  id,
  label = "Image",
  existingUrl,
  file,
  onFileChange,
  error,
  required = false,
  hint,
  previewClassName = "h-40 w-full object-cover rounded-2xl border border-line",
}) {
  // The preview URL for a freshly chosen file (revoked when it changes).
  const objectUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file]
  );

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const preview = objectUrl ?? existingUrl ?? "";

  return (
    <Field id={id} label={label} required={required} error={error} hint={hint}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex-1 space-y-2">
          <input
            id={id}
            name={id}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={error ? fileInputErrorClasses : fileInputClasses}
          />
          {file ? (
            <p className="truncate text-xs text-muted">{file.name}</p>
          ) : null}
        </div>
        {preview ? (
          <div className="w-full shrink-0 sm:w-40">
            <SafeImage src={preview} alt="Preview" className={previewClassName} />
          </div>
        ) : null}
      </div>
    </Field>
  );
}
