import { useMemo, useState } from "react";
import { AlertTriangle, Coffee, RefreshCw } from "lucide-react";
import { errorMessage } from "@/api/client";
import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import { SafeImage } from "@/components/admin/SafeImage";
import { SectionHeading } from "@/components/SectionHeading";
import { Skeleton } from "@/components/Skeleton";
import { useCafeMenu } from "@/hooks/useApi";

const TAG_LABELS = {
  veg: "Veg",
  vegan: "Vegan",
  seasonal: "Seasonal",
  signature: "Signature",
  spicy: "Spicy",
  "gluten-free": "Gluten-free",
  "gluten free": "Gluten-free",
  egg: "Egg",
  "non-veg": "Non-veg",
  "non veg": "Non-veg",
};

const TAG_STYLES = {
  veg: "border-pahadi/30 bg-pahadi/5 text-pahadi",
  vegan: "border-pahadi/30 bg-pahadi/5 text-pahadi",
  seasonal: "border-cafe/50 bg-cafe/10 text-cafe-deep",
  signature: "border-cafe/50 bg-cafe/10 text-cafe-deep",
  spicy: "border-rose-300 bg-rose-50 text-rose-600",
};

function tagLabel(tag) {
  return TAG_LABELS[tag] ?? tag.charAt(0).toUpperCase() + tag.slice(1);
}

function tagStyle(tag) {
  return TAG_STYLES[tag] ?? "border-line bg-mist text-muted";
}

/**
 * Turns the API's price string ("50.00", "₹120", "Ask") into something clean to
 * display. Whole amounts drop the trailing ".00"; unrecognised values are shown
 * untouched rather than guessed at.
 */
function formatMenuPrice(value) {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (!text) return null;
  if (/[₹$€£]|\brs\b|\binr\b/i.test(text)) return text;
  const numeric = Number(text.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(numeric)) return text;
  const hasPaise = Math.round(numeric * 100) % 100 !== 0;
  return `₹${numeric.toLocaleString("en-IN", {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

function MenuItemCard({ item }) {
  const price = formatMenuPrice(item.price);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm transition-shadow duration-200 hover:shadow-md">
      {item.image ? (
        <SafeImage
          src={item.image}
          alt={item.name}
          className="h-44 w-full object-cover"
          loading="lazy"
        />
      ) : null}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h4 className="font-display text-lg font-semibold leading-snug text-text">
            {item.name}
          </h4>
          {price ? (
            <span className="shrink-0 text-sm font-semibold tabular-nums text-pahadi">
              {price}
            </span>
          ) : (
            <span className="shrink-0 text-xs font-medium italic text-muted">Ask</span>
          )}
        </div>

        {item.description ? (
          <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
        ) : null}

        {item.tags.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <li key={tag}>
                <span
                  className={`inline-block rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide ${tagStyle(tag)}`}
                >
                  {tagLabel(tag)}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

function MenuCategorySection({ category, delay = 0 }) {
  return (
    <Reveal delay={delay}>
      <section aria-labelledby={`menu-${category.id}`} className="scroll-mt-28">
        <div className="flex items-baseline justify-between gap-4">
          <h3
            id={`menu-${category.id}`}
            className="font-display text-2xl font-semibold tracking-tight text-text"
          >
            {category.name}
          </h3>
          <span className="hidden text-xs font-medium uppercase tracking-wide text-muted sm:block">
            {category.items.length} {category.items.length === 1 ? "item" : "items"}
          </span>
        </div>

        {category.blurb ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {category.blurb}
          </p>
        ) : null}

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {category.items.map((item) => (
            <MenuItemCard key={item.id ?? item.name} item={item} />
          ))}
        </div>
      </section>
    </Reveal>
  );
}

function MenuNav({ categories, activeId, onSelect }) {
  const pillClasses = (isActive) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi ${
      isActive
        ? "border-pahadi bg-pahadi text-snow"
        : "border-line bg-snow text-muted hover:border-pahadi hover:bg-pahadi/5 hover:text-pahadi"
    }`;

  return (
    <nav aria-label="Menu categories" className="mt-10">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible">
        <button
          type="button"
          aria-pressed={activeId === null}
          onClick={() => onSelect(null)}
          className={pillClasses(activeId === null)}
        >
          All Items
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={activeId === category.id}
            onClick={() => onSelect(category.id)}
            className={pillClasses(activeId === category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>
    </nav>
  );
}

/**
 * Mirrors the real MenuItemCard (full-bleed h-44 image, padded content with a
 * name/price row, description and tag chips) so the grid holds its shape and
 * nothing jumps when the menu arrives.
 */
function MenuSkeleton() {
  return (
    <div className="mt-10" role="status" aria-live="polite">
      <span className="sr-only">Loading the menu…</span>

      <div className="flex flex-wrap justify-center gap-2" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>

      <div
        className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        aria-hidden="true"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm"
          >
            <Skeleton className="h-44 w-full" />
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="h-5 w-2/3 rounded-lg" />
                <Skeleton className="h-5 w-12 rounded-lg" />
              </div>
              <Skeleton className="mt-2.5 h-3.5 w-full rounded-full" />
              <Skeleton className="mt-2 h-3.5 w-5/6 rounded-full" />
              <div className="mt-4 flex gap-1.5">
                <Skeleton className="h-6 w-14 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MenuError({ message, onRetry }) {
  return (
    <div className="mt-10 rounded-3xl border border-line bg-mist/60 px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-snow text-cafe-deep">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold text-text">
        We couldn&rsquo;t load the menu
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
      </button>
    </div>
  );
}

function MenuEmpty() {
  return (
    <div className="mt-10 rounded-3xl border border-dashed border-line bg-snow px-6 py-14 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-muted">
        <Coffee className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold text-text">
        The menu is being updated
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        Our kitchen is refreshing the menu right now. Please check back shortly, or
        ask us at the counter.
      </p>
    </div>
  );
}

export function MenuList() {
  const { categories, loading, error, reload } = useCafeMenu();
  const [activeId, setActiveId] = useState(null);

  const selectedExists =
    activeId !== null && categories.some((category) => category.id === activeId);

  const visible = useMemo(
    () =>
      selectedExists
        ? categories.filter((category) => category.id === activeId)
        : categories,
    [categories, activeId, selectedExists]
  );

  return (
    <section id="menu" className="scroll-mt-24 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Our Menu"
          title="Something for every kind of morning"
          subtitle="Simple, seasonal and cooked to order — from a first espresso to a full plate of local food."
        />

        {loading ? <MenuSkeleton /> : null}

        {!loading && error ? (
          <MenuError message={errorMessage(error)} onRetry={reload} />
        ) : null}

        {!loading && !error && categories.length === 0 ? <MenuEmpty /> : null}

        {!loading && !error && categories.length > 0 ? (
          <>
            <MenuNav
              categories={categories}
              activeId={selectedExists ? activeId : null}
              onSelect={setActiveId}
            />
            <div className="mt-12 space-y-14">
              {visible.map((category, index) => (
                <MenuCategorySection
                  key={category.id}
                  category={category}
                  delay={index === 0 ? 0 : 80}
                />
              ))}
            </div>
          </>
        ) : null}
      </Container>
    </section>
  );
}
