import { useState } from "react";
import { Loader2 } from "lucide-react";
import { StarIcon } from "@/components/Icons";
import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import {
    MAX_RATING,
    STAY_CONTEXT_SUGGESTIONS,
    testimonialToForm,
    testimonialToPayload,
    validateTestimonialForm,
} from "./schemas.js";

function StarPicker({ value, onChange }) {
    return (
        <div role="radiogroup" aria-label="Guest rating" className="flex items-center gap-1">
            {Array.from({ length: MAX_RATING }).map((_, index) => {
                const star = index + 1;
                return (
                    <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={value === star}
                        aria-label={`${star} star${star === 1 ? "" : "s"}`}
                        onClick={() => onChange(star)}
                        className="rounded-lg p-1 text-cafe transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                    >
                        <StarIcon filled={star <= value} className="h-7 w-7" />
                    </button>
                );
            })}
            <span className="ml-2 text-sm font-medium text-muted">
                {value} / {MAX_RATING}
            </span>
        </div>
    );
}

export function TestimonialForm({ initial, onSubmit, onCancel, submitting, serverErrors = {} }) {
    const [form, setForm] = useState(() => testimonialToForm(initial));
    const [errors, setErrors] = useState({});

    function update(field, value) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    function handleSubmit(event) {
        event.preventDefault();
        const nextErrors = { ...validateTestimonialForm(form), ...serverErrors };
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;
        onSubmit(testimonialToPayload(form));
    }

    const fieldError = (name) => errors[name];

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field id="testimonial-quote" label="Customer review" required error={fieldError("quote")}>
                <textarea
                    id="testimonial-quote"
                    name="quote"
                    rows={4}
                    value={form.quote}
                    onChange={(event) => update("quote", event.target.value)}
                    placeholder="What did the guest say about their stay?"
                    aria-invalid={Boolean(fieldError("quote"))}
                    aria-describedby={fieldError("quote") ? "testimonial-quote-error" : undefined}
                    className={fieldError("quote") ? inputErrorClasses : inputClasses}
                />
            </Field>

            <div>
                <span className="mb-1.5 block text-sm font-medium text-text">
                    Rating<span className="text-cafe"> *</span>
                </span>
                <StarPicker value={form.rating} onChange={(value) => update("rating", value)} />
                {fieldError("rating") ? (
                    <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                        {fieldError("rating")}
                    </p>
                ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <Field id="testimonial-name" label="Customer name" required error={fieldError("name")}>
                    <input
                        id="testimonial-name"
                        name="name"
                        value={form.name}
                        onChange={(event) => update("name", event.target.value)}
                        placeholder="e.g. Rohan Mehta"
                        aria-invalid={Boolean(fieldError("name"))}
                        aria-describedby={fieldError("name") ? "testimonial-name-error" : undefined}
                        className={fieldError("name") ? inputErrorClasses : inputClasses}
                    />
                </Field>
                <Field id="testimonial-location" label="Location" error={fieldError("location")}>
                    <input
                        id="testimonial-location"
                        name="location"
                        value={form.location}
                        onChange={(event) => update("location", event.target.value)}
                        placeholder="e.g. Bengaluru"
                        className={inputClasses}
                    />
                </Field>
            </div>

            <Field
                id="testimonial-context"
                label="Stay description"
                error={fieldError("context")}
                hint="Optional — a short note such as “Stayed for a night”. Pick a suggestion or type your own."
            >
                <input
                    id="testimonial-context"
                    name="context"
                    list="testimonial-context-options"
                    value={form.context}
                    onChange={(event) => update("context", event.target.value)}
                    placeholder="e.g. Stayed for a night"
                    className={inputClasses}
                />
                <datalist id="testimonial-context-options">
                    {STAY_CONTEXT_SUGGESTIONS.map((option) => (
                        <option key={option} value={option} />
                    ))}
                </datalist>
            </Field>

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
                    {submitting ? "Saving…" : initial ? "Save review" : "Add review"}
                </button>
            </div>
        </form>
    );
}
