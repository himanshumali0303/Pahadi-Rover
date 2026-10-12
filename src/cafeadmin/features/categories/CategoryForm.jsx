import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { Select } from "../../components/Select.jsx";
import { ImageUploadField } from "../../components/ImageUploadField.jsx";
import { CATEGORY_STATUS_OPTIONS, categoryToForm, validateCategoryForm } from "./schemas.js";

export function CategoryForm({ initial, onSubmit, onCancel, submitting, serverErrors = {} }) {
    const [form, setForm] = useState(() => categoryToForm(initial));
    const [errors, setErrors] = useState({});

    function update(field, value) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        const nextErrors = { ...validateCategoryForm(form), ...serverErrors };
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        onSubmit({ ...form });
    }

    const fieldError = (name) => errors[name];

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field id="category-name" label="Category name" required error={fieldError("name")}>
                <input
                    id="category-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="e.g. Starters"
                    aria-invalid={Boolean(fieldError("name"))}
                    aria-describedby={fieldError("name") ? "category-name-error" : undefined}
                    className={fieldError("name") ? inputErrorClasses : inputClasses}
                />
            </Field>

            <Field
                id="category-slug"
                label="Slug"
                error={fieldError("slug")}
                hint="Optional — generated from the name when left blank."
            >
                <input
                    id="category-slug"
                    name="slug"
                    type="text"
                    value={form.slug}
                    onChange={(event) => update("slug", event.target.value)}
                    placeholder="starters"
                    aria-invalid={Boolean(fieldError("slug"))}
                    className={fieldError("slug") ? inputErrorClasses : inputClasses}
                />
            </Field>

            <Field id="category-description" label="Description" error={fieldError("description")}>
                <textarea
                    id="category-description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={(event) => update("description", event.target.value)}
                    placeholder="Optional short note about this category."
                    className={inputClasses}
                />
            </Field>

            <ImageUploadField
                id="category-image"
                label="Image"
                value={form.image}
                onChange={(value) => update("image", value)}
                error={fieldError("image")}
                hint="Optional — used as the category banner."
            />

            <Select
                id="category-status"
                label="Status"
                value={form.status}
                onChange={(value) => update("status", value)}
                options={CATEGORY_STATUS_OPTIONS}
                error={fieldError("status")}
            />

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60 sm:w-auto"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi disabled:opacity-60 sm:w-auto"
                >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                    {submitting ? "Saving…" : initial ? "Save category" : "Create category"}
                </button>
            </div>
        </form>
    );
}
