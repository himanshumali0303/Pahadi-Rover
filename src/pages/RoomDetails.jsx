import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Container } from "@/components/Container";
import { Button } from "@/components/Button";
import { RoomImageGallery } from "@/components/RoomImageGallery";
import { RoomPrice } from "@/components/RoomPrice";
import { FacilityChips } from "@/components/FacilityChips";
import { CheckAvailabilityModal } from "@/components/CheckAvailabilityModal";
import { EmptyState, ErrorState } from "@/components/admin/StateViews";
import { ArrowRightIcon } from "@/components/Icons";
import { errorMessage, isApiConfigured } from "@/api/client";
import { getRoomById } from "@/data/rooms";
import { fetchRoomBundle, useAsync } from "@/hooks/useApi";
import { galleryImagesOf, roomSummary } from "@/lib/roomDisplay";

function DetailsSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-5" aria-busy="true" aria-label="Loading room">
      <div className="lg:col-span-3">
        <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-mist" />
        <div className="mt-4 flex gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-16 w-20 animate-pulse rounded-lg bg-mist" />
          ))}
        </div>
      </div>
      <div className="space-y-4 lg:col-span-2">
        <div className="h-8 w-40 animate-pulse rounded-full bg-mist" />
        <div className="h-4 w-full animate-pulse rounded-full bg-mist" />
        <div className="h-11 w-full animate-pulse rounded-xl bg-mist" />
      </div>
    </div>
  );
}

/**
 * Public room details. Fetches GET /api/rooms/<id>/ plus the room's facilities
 * and images. Falls back to the published static room when no backend is
 * configured (so the link still works in local/preview builds), and shows real
 * loading/error/not-found states otherwise — never a fabricated room.
 */
export default function RoomDetails() {
  const { roomId } = useParams();
  const configured = isApiConfigured();
  const [showAvailability, setShowAvailability] = useState(false);

  const { data, loading, error, reload } = useAsync(
    () => fetchRoomBundle(roomId),
    { enabled: configured && Boolean(roomId) }
  );

  const staticRoom = configured ? null : getRoomById(roomId);
  const room = configured ? data : staticRoom;
  const summary = room ? roomSummary(room) : "";
  const busy = configured && loading;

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
            {busy ? "Room details" : room?.name || "Room details"}
          </h1>
          {summary ? (
            <p className="mt-2 text-base text-ink-inverse/75">{summary}</p>
          ) : null}
        </Container>
      </header>

      <section className="py-12 sm:py-16">
        <Container>
          {busy ? (
            <DetailsSkeleton />
          ) : error ? (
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
