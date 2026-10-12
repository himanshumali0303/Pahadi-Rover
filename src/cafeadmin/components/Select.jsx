import { ChevronDown } from "lucide-react";
import { inputClasses } from "@/components/admin/fields";

/**
 * Native <select> styled to match the panel's inputs. `options` is an array of
 * `{ value, label }`; an optional empty option is prepended via `placeholder`.
 */
export function Select({ id, label, value, onChange, options, placeholder, error, required = false, className = "" }) {
    return (
        <div className={className}>
            {label ? (
                <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text">
                    {label}
                    {required ? <span className="text-cafe"> *</span> : null}
                </label>
            ) : null}
            <div className="relative">
                <select
                    id={id}
                    name={id}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    aria-invalid={Boolean(error)}
                    className={`${inputClasses} appearance-none pr-10`}
                >
                    {placeholder ? <option value="">{placeholder}</option> : null}
                    {options.map((option) => (
                        <option key={option.value} value={option.value} disabled={option.disabled}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                />
            </div>
            {error ? <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p> : null}
        </div>
    );
}
