import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { Select } from "../../components/Select.jsx";
import { ImageUploadField } from "../../components/ImageUploadField.jsx";
import { CAFE_STATUS_OPTIONS, CURRENCY_OPTIONS, cafeToForm, validateCafeForm } from "./schemas.js";

function TextField({ id, label, value, onChange, error, required, type = "text", placeholder, hint, autoComplete }) {
    return (
        <Field id={id} label={label} required={required} error={error} hint={hint}>
            <input
                id={id}
                name={id}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className={error ? inputErrorClasses : inputClasses}
            />
        </Field>
    );
}

/** Cafe create/edit form. `serverErrors` maps repository field errors inline. */
export function CafeForm({ initial, onSubmit, onCancel, submitting, serverErrors = {} }) {
    const [form, setForm] = useState(() => cafeToForm(initial));
    const [errors, setErrors] = useState({});

    function update(field, value) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        const nextErrors = { ...validateCafeForm(form), ...serverErrors };
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        onSubmit({ ...form });
    }

    const fieldError = (name) => errors[name];

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <TextField
                id="cafe-name"
                label="Cafe name"
                required
                value={form.name}
                onChange={(value) => update("name", value)}
                error={fieldError("name")}
                placeholder="e.g. Cafe Pahadi"
            />

            <TextField
                id="cafe-slug"
                label="Slug"
                value={form.slug}
                onChange={(value) => update("slug", value)}
                error={fieldError("slug")}
                hint="Optional — generated from the name when left blank."
                placeholder="cafe-pahadi"
            />

            <Field id="cafe-description" label="Description" error={fieldError("description")}>
                <textarea
                    id="cafe-description"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={(event) => update("description", event.target.value)}
                    placeholder="A short introduction shown to guests."
                    className={inputClasses}
                />
            </Field>

            <ImageUploadField
                id="cafe-logo"
                label="Logo"
                value={form.logo}
                onChange={(value) => update("logo", value)}
                error={fieldError("logo")}
                hint="Square image works best."
            />

            <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                    id="cafe-phone"
                    label="Phone"
                    type="tel"
                    value={form.phone}
                    onChange={(value) => update("phone", value)}
                    error={fieldError("phone")}
                    placeholder="+91 98765 43210"
                />
                <TextField
                    id="cafe-email"
                    label="Email"
                    type="email"
                    value={form.email}
                    onChange={(value) => update("email", value)}
                    error={fieldError("email")}
                    placeholder="hello@example.com"
                />
            </div>

            <TextField
                id="cafe-address"
                label="Address"
                value={form.address}
                onChange={(value) => update("address", value)}
                error={fieldError("address")}
                placeholder="Street, city, state"
            />

            <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                    id="cafe-hours"
                    label="Opening hours"
                    value={form.openingHours}
                    onChange={(value) => update("openingHours", value)}
                    error={fieldError("openingHours")}
                    placeholder="7:00 AM – 10:00 PM"
                />
                <TextField
                    id="cafe-timezone"
                    label="Timezone"
                    value={form.timezone}
                    onChange={(value) => update("timezone", value)}
                    error={fieldError("timezone")}
                    placeholder="Asia/Kolkata"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <Select
                    id="cafe-currency"
                    label="Currency"
                    value={form.currency}
                    onChange={(value) => update("currency", value)}
                    options={CURRENCY_OPTIONS.map((code) => ({ value: code, label: code }))}
                    error={fieldError("currency")}
                />
                <Select
                    id="cafe-status"
                    label="Status"
                    value={form.status}
                    onChange={(value) => update("status", value)}
                    options={CAFE_STATUS_OPTIONS}
                    error={fieldError("status")}
                />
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
                    {submitting ? "Saving…" : initial ? "Save cafe" : "Create cafe"}
                </button>
            </div>
        </form>
    );
}
