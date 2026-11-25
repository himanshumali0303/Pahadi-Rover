import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Container } from "@/components/Container";
import { Button } from "@/components/Button";
import { Skeleton } from "@/components/Skeleton";
import { RoomImageGallery } from "@/components/RoomImageGallery";
import { RoomPrice } from "@/components/RoomPrice";
import { FacilityChips } from "@/components/FacilityChips";
import { CheckAvailabilityModal } from "@/components/CheckAvailabilityModal";
import { EmptyState, ErrorState } from "@/components/admin/StateViews";
import { ArrowRightIcon } from "@/components/Icons";
import { errorMessage } from "@/api/client";
import { fetchRoomBundle, useAsync } from "@/hooks/useApi";
import { galleryImagesOf, roomSummary } from "@/lib/roomDisplay";

/**
 * Mirrors the loaded room layout — gallery + sticky booking card, then the
 * "About / Facilities" row — so the skeleton occupies the same space and the
 * page does not shift when data arrives.
 */
function DetailsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading room">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="mt-4 flex gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-20 rounded-lg" />
            ))}
          </div>
        </div>

        <aside className="lg:col-span-2">
          <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm">
            <Skeleton className="h-9 w-32 rounded-lg" />
            <Skeleton className="mt-3 h-4 w-40 rounded-full" />
            <Skeleton className="mt-5 h-11 w-full rounded-xl" />
            <Skeleton className="mt-4 h-3.5 w-full rounded-full" />
            <Skeleton className="mt-2 h-3.5 w-3/4 rounded-full" />
          </div>
        </aside>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Skeleton className="h-6 w-40 rounded-lg" />
          <Skeleton className="mt-4 h-4 w-full rounded-full" />
          <Skeleton className="mt-2.5 h-4 w-11/12 rounded-full" />
          <Skeleton className="mt-2.5 h-4 w-4/5 rounded-full" />
        </div>
        <div>
          <Skeleton className="h-6 w-28 rounded-lg" />
          <div className="mt-4 space-y-2.5">
            <Skeleton className="h-5 w-36 rounded-full" />
            <Skeleton className="h-5 w-32 rounded-full" />
            <Skeleton className="h-5 w-40 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Public room details. The route param is the room SLUG (GET /api/rooms/<slug>/
 * nests the room's facilities and images). Shows real loading/error/not-found
 * states — never a fabricated room, and no static fallback.
 */
export default function RoomDetails() {
  const { roomId } = useParams();
  const [showAvailability, setShowAvailability] = useState(false);

  const { data, loading, error, reload } = useAsync(
    () => fetchRoomBundle(roomId),
    { enabled: Boolean(roomId) }
  );

  const room = data ?? null;
  const summary = room ? roomSummary(room) : "";

  return (
    <>
      <header className="bg-ink pt-28 pb-10 sm:pt-32 sm:pb-12">
        <Container>
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink-inverse/70 transition-colors hover:text-ink-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe"
          >
            <ArrowRightIcon className="rotate-180" />
            All rooms
          </Link>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold tracking-tight text-ink-inverse sm:text-4xl">
            {loading ? "Room details" : room?.name || "Room details"}
          </h1>
          {summary ? (
            <p className="mt-2 text-base text-ink-inverse/75">{summary}</p>
          ) : null}
        </Container>
      </header>

      <section className="py-12 sm:py-16">
        <Container>
          {loading ? (
            <DetailsSkeleton />
          ) : error && error.status !== 404 ? (
            <ErrorState message={errorMessage(error)} onRetry={reload} />
          ) : !room ? (
            <EmptyState
              title="We couldn't find that room"
              message="It may have been removed, or the link is out of date. Browse all our rooms to find another stay."
              action={<Button href="/rooms">Back to all rooms</Button>}
            />
          ) : (
            <>
              <div className="grid gap-10 lg:grid-cols-5">
                <div className="lg:col-span-3">
                  <RoomImageGallery
                    images={galleryImagesOf(room)}
                    roomName={room.name}
                  />
                </div>

                <aside className="lg:col-span-2">
                  <div className="rounded-3xl border border-line bg-snow p-6 shadow-sm lg:sticky lg:top-24">
                    <RoomPrice
                      price={room.price}
                      priceUnit={room.priceUnit}
                      size="lg"
                    />
                    {summary ? (
                      <p className="mt-2 text-sm font-medium text-muted">
                        {summary}
                      </p>
                    ) : null}

                    <Button
                      onClick={() => setShowAvailability(true)}
                      className="mt-5 w-full"
                    >
                      Check Availability
                    </Button>
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      Sending a request doesn&apos;t hold the dates — the
                      property confirms availability with you directly.
                    </p>
                  </div>
                </aside>
              </div>

              <div className="mt-12 grid gap-10 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <h2 className="font-display text-xl font-semibold text-text">
                    About this room
                  </h2>
                  <p className="mt-3 leading-relaxed text-muted">
                    {room.longDescription || room.shortDescription || "Details coming soon."}
                  </p>
                </div>

                <div>
                  <h2 className="font-display text-xl font-semibold text-text">
                    Facilities
                  </h2>
                  {room.facilities && room.facilities.length > 0 ? (
                    <div className="mt-4">
                      <FacilityChips facilities={room.facilities} />
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-muted">
                      Facility details for this room aren&apos;t available yet.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </Container>
      </section>

      {showAvailability && room ? (
        <CheckAvailabilityModal
          room={room}
          onClose={() => setShowAvailability(false)}
        />
      ) : null}
    </>
  );
}
