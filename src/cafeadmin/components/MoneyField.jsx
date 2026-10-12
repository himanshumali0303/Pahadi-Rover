import { Field, inputClasses, inputErrorClasses } from "@/components/admin/fields";
import { formatMoney } from "../lib/money.js";

/**
 * Amount input in MAJOR units (e.g. "249.50"). The parent converts to integer
 * minor units with `toMinor` before saving. Shows both the currency symbol and
 * a live formatted preview so the stored minor value is never a mystery.
 */
export function MoneyField({
    id,
    label = "Price",
    value,
    onChange,
    currency = "INR",
    error,
    required = false,
    hint,
}) {
    const minorPreview = value === "" || value == null ? null : Math.round(Number(value) * 100);
    const showPreview = minorPreview != null && Number.isFinite(minorPreview) && !error;

    return (
        <Field
            id={id}
            label={label}
            required={required}
            error={error}
            hint={showPreview ? `Stored as ${minorPreview} minor units · ${formatMoney(minorPreview, currency)}` : hint}
        >
            <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
                    {currency}
                </span>
                <input
                    id={id}
                    name={id}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder="0.00"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={`${error ? inputErrorClasses : inputClasses} pl-14`}
                />
            </div>
        </Field>
    );
}
