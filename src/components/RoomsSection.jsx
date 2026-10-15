import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { RoomCard } from "@/components/RoomCard";
import { RoomCardSkeleton } from "@/components/RoomCardSkeleton";
import { useRoomList } from "@/hooks/useApi";

export function RoomsSection() {
  const { rooms, loading, error } = useRoomList();

  // Nothing to tease: hide the whole section rather than show fabricated rooms.
  if (!loading && (error || rooms.length === 0)) return null;

  return (
    <section id="rooms" className="scroll-mt-24 py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Accommodation"
          title="Stay With Us"
          subtitle="Comfortable rooms designed for rest — walk down for coffee and food whenever you like."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {loading
            ? Array.from({ length: 2 }).map((_, index) => (
                <RoomCardSkeleton key={index} />
              ))
            : rooms.map((room, index) => (
                <Reveal key={room.slug || room.apiId || room.id} delay={index * 80}>
                  <RoomCard room={room} />
                </Reveal>
              ))}
        </div>
      </Container>
    </section>
  );
}
