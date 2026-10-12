import { Search, X } from "lucide-react";
import { inputClasses } from "@/components/admin/fields";

/** Search box with a leading icon and a clear button. */
export function SearchInput({ id = "search", value, onChange, placeholder = "Search…", label = "Search" }) {
    return (
        <div className="relative">
          <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
          />
            <input
                id={id}
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-label={label}
                className={`${inputClasses} pl-10 pr-10`}
            />
            {value ? (
                <button
                    type="button"
                    onClick={() => onChange("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                >
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
}
