/**
 * Placeholder shown while the room list loads. Mirrors RoomCard's dimensions
 * (image aspect, text rows, action row) so there is no layout shift when the
 * real cards arrive.
 */
export function RoomCardSkeleton() {
  return (
    <div
      className="flex animate-pulse flex-col overflow-hidden rounded-3xl border border-line bg-snow"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] w-full bg-mist" />
      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="h-5 w-2/3 rounded-full bg-mist" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded-full bg-mist" />
          <div className="h-3 w-4/5 rounded-full bg-mist" />
        </div>
        <div className="h-6 w-28 rounded-full bg-mist" />
        <div className="h-3 w-1/2 rounded-full bg-mist" />
        <div className="flex gap-2">
          <div className="h-6 w-20 rounded-full bg-mist" />
          <div className="h-6 w-16 rounded-full bg-mist" />
        </div>
        <div className="mt-auto flex gap-2 pt-2">
          <div className="h-10 flex-1 rounded-xl bg-mist" />
          <div className="h-10 flex-1 rounded-xl bg-mist" />
        </div>
      </div>
    </div>
  );
}
