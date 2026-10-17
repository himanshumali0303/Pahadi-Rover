import { Link } from "react-router-dom";
import { BedDouble, Plus } from "lucide-react";
import { getRooms } from "@/api/rooms";
import { errorMessage } from "@/api/client";
import { Pagination } from "@/components/admin/Pagination";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/StateViews";
import { usePagedList } from "@/hooks/useApi";

export default function RoomsAdminPage() {
  const { items, loading, error, reload, page, goToPage, count, next, previous } =
    usePagedList(getRooms);

  return (
    <>
      <PageHeader
        eyebrow="Rooms"
        title="Rooms"
        subtitle="Guest rooms shown on the site. Open a room to edit it or manage its facilities and photos."
        actions={
          <Link
            to="/admin/rooms/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pahadi px-5 py-2.5 text-sm font-semibold text-snow shadow-sm transition-colors duration-200 hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add room
          </Link>
        }
      />

      <div className="mt-8 space-y-4">
        {loading ? <LoadingState label="Loading rooms…" /> : null}
        {!loading && error ? <ErrorState message={errorMessage(error)} onRetry={reload} /> : null}
        {!loading && !error && items.length === 0 ? (
          <EmptyState
            title="No rooms yet"
            message="Add your first room to start showing accommodation on the site."
          />
        ) : null}

        {!loading && !error && items.length > 0 ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2">
              {items.map((record) => {
                const name = record?.name ?? record?.title ?? "Untitled";
                const short =
                  record?.short_description ??
                  record?.shortDescription ??
                  record?.summary ??
                  record?.description ??
                  "";
                const meta = [
                  record?.price != null && record.price !== "" ? `₹${record.price}` : null,
                  record?.availability_text ?? record?.availabilityText,
                ]
                  .filter(Boolean)
                  .join(" · ");
                const isActive = record?.is_active !== false;
                return (
                  <li key={record.id} className="flex flex-col rounded-3xl border border-line bg-snow p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pahadi/10 text-pahadi">
                          <BedDouble className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p className="font-display text-lg font-semibold text-text">{name}</p>
                      </div>
                      {!isActive ? (
                        <span className="shrink-0 rounded-full border border-ink/15 bg-ink/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    {short ? <p className="mt-3 text-sm leading-relaxed text-muted">{short}</p> : null}
                    {meta ? <p className="mt-2 text-xs font-medium text-pahadi">{meta}</p> : null}

                    <div className="mt-4 flex flex-1 items-end">
                      <Link
                        to={`/admin/rooms/${record.slug ?? record.id}`}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-pahadi px-3 py-2 text-xs font-semibold text-snow transition-colors hover:bg-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                      >
                        Manage room
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>

            <Pagination page={page} count={count} next={next} previous={previous} onChange={goToPage} label="rooms" />
          </>
        ) : null}
      </div>
    </>
  );
}