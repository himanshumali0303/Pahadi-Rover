import { useState } from "react";
import { PageHero } from "@/components/PageHero";
import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { Button } from "@/components/Button";
import { BookingCTA } from "@/components/BookingCTA";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { StayFacts } from "@/components/StayFacts";
import { RoomCard } from "@/components/RoomCard";
import { RoomCardSkeleton } from "@/components/RoomCardSkeleton";
import { RoomFilters } from "@/components/RoomFilters";
import { EmptyState, ErrorState } from "@/components/admin/StateViews";
import { errorMessage } from "@/api/client";
import { rooms as staticRooms } from "@/data/rooms";
import { useRoomList } from "@/hooks/useApi";
import { buildRoomEnquiry, buildWhatsAppUrl, hasWhatsApp } from "@/lib/whatsapp";

export const META = {
  title: "Rooms & Stay",
  description:
    "Comfortable rooms at Pahadi Rovers in the hills — see every photo of each room, its facilities and what's included, and ask about availability.",
  alternates: {
    canonical: "/rooms",
  },
};

export default function RoomsPage() {
  const [filters, setFilters] = useState({});
  const { rooms, loading, error, live, reload } = useRoomList(staticRooms, filters);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <>
      <PageHero
        eyebrow="Stay With Us"
        title="Rooms made for slow mornings"
        subtitle="Comfortable rooms, warm service, and every photo of each room on this page."
        image="/views/view-01.jpg"
        imageAlt="The mountain view from the property"
      />

      <section id="rooms" className="scroll-mt-24 py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Accommodation"
            title="Our Rooms"
            subtitle="Pick a room that fits your trip. Prices, capacity and facilities are shown exactly as the property lists them."
          />

          {live ? (
            <div className="mt-10">
              <RoomFilters
                value={filters}
                onApply={setFilters}
                onClear={() => setFilters({})}
              />
            </div>
          ) : null}

          <div className="mt-10">
            {loading ? (
              <div
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                aria-busy="true"
                aria-label="Loading rooms"
              >
                {Array.from({ length: 3 }).map((_, index) => (
                  <RoomCardSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <ErrorState message={errorMessage(error)} onRetry={reload} />
            ) : rooms.length === 0 ? (
              <EmptyState
                title="No rooms available right now"
                message={
                  hasFilters
                    ? "No rooms match your filters. Try widening them, or clear the filters to see every room."
                    : "We couldn't find any rooms to show yet. Please check back soon or contact us directly."
                }
                action={
                  hasFilters ? (
                    <Button onClick={() => setFilters({})}>Clear filters</Button>
                  ) : null
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rooms.map((room) => (
                  <RoomCard key={room.apiId ?? room.id} room={room} />
                ))}
              </div>
            )}
          </div>

          {!loading && !error && rooms.length > 0 ? (
            <Reveal className="mt-12">
              <div className="rounded-3xl bg-pahadi px-6 py-10 text-center sm:px-10">
                <h2 className="font-display text-2xl font-semibold text-snow sm:text-3xl">
                  Not sure which room suits you?
                </h2>
                <p className="mx-auto mt-3 max-w-md text-snow/85">
                  Tell us who&apos;s travelling and we&apos;ll help you pick the
                  right stay for your trip.
                </p>
                <div className="mt-6">
                  <Button
                    href={
                      hasWhatsApp
                        ? buildWhatsAppUrl(buildRoomEnquiry())
                        : "/contact"
                    }
                    external={hasWhatsApp}
                    variant="light"
                  >
                    {hasWhatsApp ? "Enquire on WhatsApp" : "Book a Stay"}
                  </Button>
                </div>
              </div>
            </Reveal>
          ) : null}
        </Container>
      </section>

      <StayFacts />
      <TestimonialsSection />
      <BookingCTA />
    </>
  );
}
