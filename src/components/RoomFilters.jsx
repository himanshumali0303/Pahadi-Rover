import { useState } from "react";
import { Button } from "@/components/Button";
import { inputClasses, labelClasses } from "@/components/admin/fields";

const EMPTY = {
  maxGuests: "",
  bedrooms: "",
  bathrooms: "",
  minPrice: "",
  maxPrice: "",
};

function options(count) {
  return Array.from({ length: count }, (_, index) => index + 1);
}

/**
 * Server-side room filters. The selected values are mapped to the backend's
 * (assumed, see ROOM_FILTER_PARAMS) query params by the hook — never inferred
 * client-side, and never applied to fields the API hasn't returned. Submitting
 * the form issues a single request; Clear resets everything.
 */
export function RoomFilters({ value, onApply, onClear }) {
  const [draft, setDraft] = useState(() => ({ ...EMPTY, ...value }));

  const update = (key) => (event) =>
    setDraft((current) => ({ ...current, [key]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    onApply(draft);
  }

  function handleClear() {
    setDraft(EMPTY);
    onClear();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-line bg-snow p-5 shadow-sm sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="filter-guests" className={labelClasses}>
            Guests
          </label>
          <select
            id="filter-guests"
            value={draft.maxGuests}
            onChange={update("maxGuests")}
            className={inputClasses}
          >
            <option value="">Any</option>
            {options(6).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-bedrooms" className={labelClasses}>
            Bedrooms
          </label>
          <select
            id="filter-bedrooms"
            value={draft.bedrooms}
            onChange={update("bedrooms")}
            className={inputClasses}
          >
            <option value="">Any</option>
            {options(4).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-bathrooms" className={labelClasses}>
            Bathrooms
          </label>
          <select
            id="filter-bathrooms"
            value={draft.bathrooms}
            onChange={update("bathrooms")}
            className={inputClasses}
          >
            <option value="">Any</option>
            {options(4).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-min-price" className={labelClasses}>
            Min price (₹)
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="No minimum"
            value={draft.minPrice}
            onChange={update("minPrice")}
            className={inputClasses}
          />
        </div>

        <div>
          <label htmlFor="filter-max-price" className={labelClasses}>
            Max price (₹)
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            inputMode="numeric"
            placeholder="No maximum"
            value={draft.maxPrice}
            onChange={update("maxPrice")}
            className={inputClasses}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={handleClear} className="w-full sm:w-auto">
          Clear filters
        </Button>
        <Button type="submit" className="w-full sm:w-auto">
          Apply filters
        </Button>
      </div>
    </form>
  );
}
