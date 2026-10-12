import { useEffect, useRef } from "react";
import { Upload } from "lucide-react";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";

/**
 * Image input: paste a URL or pick a local file. In mock mode the file is shown
 * via an in-memory object URL (there is no upload endpoint) — the value is
 * still just a URL string, which is exactly what the backend contract expects.
 */
export function ImageUploadField({
    id,
    label = "Image",
    value,
    onChange,
    error,
    hint,
}) {
    const objectUrlRef = useRef(null);

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        };
    }, []);

    function handleFile(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        const objectUrl = URL.createObjectURL(file);
        objectUrlRef.current = objectUrl;
        onChange(objectUrl);
        event.target.value = "";
    }

    const isObjectUrl = value?.startsWith("blob:");

    return (
        <Field id={id} label={label} error={error} hint={hint}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="flex-1 space-y-2">
                    <input
                        id={id}
                        name={id}
                        type="url"
                        value={isObjectUrl ? "" : value}
                        onChange={(event) => onChange(event.target.value)}
                        placeholder="https://…"
                        aria-invalid={Boolean(error)}
                        className={error ? inputErrorClasses : inputClasses}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-snow px-4 py-2 text-xs font-semibold text-text transition-colors hover:border-pahadi hover:text-pahadi focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pahadi">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        Upload image
                        <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
                    </label>
                    {isObjectUrl ? (
                        <p className="text-xs text-muted">
                            Preview only — file uploads live in memory while in mock mode.
                        </p>
                    ) : null}
                </div>
                {value ? (
                    <div className="w-full shrink-0 sm:w-40">
                        <img
                            src={value}
                            alt="Preview"
                            className="h-40 w-full rounded-2xl border border-line object-cover"
                            onError={(event) => {
                                event.currentTarget.style.display = "none";
                            }}
                        />
                    </div>
                ) : null}
            </div>
        </Field>
    );
}
