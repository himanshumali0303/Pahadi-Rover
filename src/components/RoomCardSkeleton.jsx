/**
 * Placeholder shown while the room list loads. Mirrors RoomCard's layout
 * (image aspect, title, availability pill, description, price, summary,
 * facility chips, action row) so there is no layout shift when the real
 * cards arrive. Uses the shared `.skeleton` shimmer primitive.
 */
export function RoomCardSkeleton() {
  return (
    <article
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-snow shadow-sm"
      aria-hidden="true"
    >
      <div className="skeleton relative aspect-[4/3] w-full" />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="skeleton relative h-6 w-2/3 rounded-lg" />
        <div className="skeleton relative mt-3 h-5 w-24 rounded-full" />
        <div className="mt-3 space-y-2">
          <div className="skeleton relative h-3.5 w-full rounded-full" />
          <div className="skeleton relative h-3.5 w-4/5 rounded-full" />
        </div>

        <div className="mt-5">
          <div className="skeleton relative h-7 w-28 rounded-lg" />
        </div>
        <div className="skeleton relative mt-2 h-3.5 w-1/2 rounded-full" />

        <div className="mt-4 flex flex-wrap gap-2">
          <div className="skeleton relative h-6 w-20 rounded-full" />
          <div className="skeleton relative h-6 w-16 rounded-full" />
          <div className="skeleton relative h-6 w-14 rounded-full" />
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-6 sm:flex-row">
          <div className="skeleton relative h-10 w-full rounded-xl sm:w-36" />
          <div className="skeleton relative h-10 w-full rounded-xl sm:w-32" />
        </div>
      </div>
    </article>
  );
}
