import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { Select } from "../../components/Select.jsx";
import { MoneyField } from "../../components/MoneyField.jsx";
import { ImageUploadField } from "../../components/ImageUploadField.jsx";
import {
    DIETARY_TAGS,
    ITEM_STATUS_OPTIONS,
    ITEM_TYPE_OPTIONS,
    itemToForm,
    itemToPayload,
    validateMenuItemForm,
} from "./schemas.js";

function TextField({ id, label, value, onChange, error, required, type = "text", placeholder, hint }) {
    return (
        <Field id={id} label={label} required={required} error={error} hint={hint}>
            <input
                id={id}
                name={id}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className={error ? inputErrorClasses : inputClasses}
            />
        </Field>
    );
}

export function MenuItemForm({ initial, categories, currency = "INR", onSubmit, onCancel, submitting, serverErrors = {} }) {
    const [form, setForm] = useState(() => ({ ...itemToForm(initial), currency: initial?.currency ?? currency }));
    const [errors, setErrors] = useState({});

    function update(field, value) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    function toggleTag(tag) {
        setForm((current) => {
            const tags = current.dietaryTags.includes(tag)
                ? current.dietaryTags.filter((entry) => entry !== tag)
                : [...current.dietaryTags, tag];
            return { ...current, dietaryTags: tags };
        });
    }

    function handleSubmit(event) {
        event.preventDefault();
        const nextErrors = { ...validateMenuItemForm(form), ...serverErrors };
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        onSubmit(itemToPayload(form, currency));
    }

    const fieldError = (name) => errors[name];

    const categoryOptions = categories.map((category) => ({
        value: category.id,
        label: category.status === "inactive" ? `${category.name} (inactive)` : category.name,
        disabled: category.status === "inactive" && category.id !== form.categoryId,
    }));

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <TextField
                id="item-name"
                label="Item name"
                required
                value={form.name}
                onChange={(value) => update("name", value)}
                error={fieldError("name")}
                placeholder="e.g. Chicken Momos"
            />

            <Select
                id="item-category"
                label="Category"
                required
                value={form.categoryId}
                onChange={(value) => update("categoryId", value)}
                options={categoryOptions}
                placeholder="Select a category"
                error={fieldError("categoryId")}
            />

            <div className="grid gap-4 sm:grid-cols-2">
                <MoneyField
                    id="item-price"
                    label="Price"
                    required
                    value={form.price}
                    onChange={(value) => update("price", value)}
                    currency={currency}
                    error={fieldError("price")}
                />
                <MoneyField
                    id="item-compare"
                    label="Compare-at price"
                    value={form.compareAtPrice}
                    onChange={(value) => update("compareAtPrice", value)}
                    currency={currency}
                    error={fieldError("compareAtPrice")}
                    hint="Optional — shows as a struck-through original price."
                />
            </div>

            <TextField
                id="item-short"
                label="Short description"
                value={form.shortDescription}
                onChange={(value) => update("shortDescription", value)}
                error={fieldError("shortDescription")}
                placeholder="One line shown in lists."
            />

            <Field id="item-description" label="Description" error={fieldError("description")}>
                <textarea
                    id="item-description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={(event) => update("description", event.target.value)}
                    placeholder="Full description shown on the menu."
                    className={inputClasses}
                />
            </Field>

            <ImageUploadField
                id="item-image"
                label="Image"
                value={form.image}
                onChange={(value) => update("image", value)}
                error={fieldError("image")}
            />

            <div className="grid gap-4 sm:grid-cols-2">
                <Select
                    id="item-type"
                    label="Type"
                    value={form.itemType}
                    onChange={(value) => update("itemType", value)}
                    options={ITEM_TYPE_OPTIONS}
                    error={fieldError("itemType")}
                />
                <TextField
                    id="item-prep"
                    label="Prep time (minutes)"
                    type="number"
                    value={form.preparationTime}
                    onChange={(value) => update("preparationTime", value)}
                    error={fieldError("preparationTime")}
                    placeholder="15"
                />
            </div>

            <Field id="item-tags" label="Dietary tags" error={fieldError("dietaryTags")}>
                <div className="flex flex-wrap gap-2">
                    {DIETARY_TAGS.map((tag) => {
                        const selected = form.dietaryTags.includes(tag.value);
                        return (
                            <button
                                key={tag.value}
                                type="button"
                                onClick={() => toggleTag(tag.value)}
                                aria-pressed={selected}
                                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi ${
                                    selected
                                        ? "border-pahadi bg-pahadi/10 text-pahadi"
                                        : "border-line text-muted hover:border-pahadi hover:text-pahadi"
                                }`}
                            >
                                {tag.label}
                            </button>
                        );
                    })}
                </div>
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
                <Select
                    id="item-status"
                    label="Status"
                    value={form.status}
                    onChange={(value) => update("status", value)}
                    options={ITEM_STATUS_OPTIONS}
                    error={fieldError("status")}
                />
                <label className="flex items-end gap-2 pb-3 text-sm font-medium text-text">
                    <input
                        type="checkbox"
                        checked={form.isAvailable}
                        onChange={(event) => update("isAvailable", event.target.checked)}
                        className="h-4 w-4 rounded border-line text-pahadi focus:ring-pahadi"
                    />
                    Available today
                </label>
                <label className="flex items-end gap-2 pb-3 text-sm font-medium text-text">
                    <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(event) => update("isFeatured", event.target.checked)}
                        className="h-4 w-4 rounded border-line text-pahadi focus:ring-pahadi"
                    />
                    Featured
                </label>
            </div>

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
                    {submitting ? "Saving…" : initial ? "Save item" : "Create item"}
                </button>
            </div>
        </form>
    );
}
