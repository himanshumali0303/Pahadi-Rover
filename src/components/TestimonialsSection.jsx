import { useMemo } from "react";
import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { Skeleton } from "@/components/Skeleton";
import { QuoteIcon, StarIcon } from "@/components/Icons";
import {
  getPublishedTestimonials,
  getTestimonialRating,
} from "@/data/testimonials";
import { getTestimonials } from "@/api/testimonials";
import { mapTestimonialRecord } from "@/api/normalize";
import { useLiveList } from "@/hooks/useApi";

const MAX_RATING = 5;

/**
 * Mirrors the testimonial card (quote mark, paragraph, star row and the
 * author block) so the grid keeps its height while live data loads.
 */
function TestimonialsSkeleton() {
  return (
    <ul
      className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-hidden="true"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <li key={index} className="h-full">
          <div className="flex h-full flex-col rounded-3xl border border-line bg-snow p-6">
            <Skeleton className="h-7 w-7 rounded-lg" />
            <div className="mt-4 flex-1 space-y-2.5">
              <Skeleton className="h-4 w-full rounded-full" />
              <Skeleton className="h-4 w-full rounded-full" />
              <Skeleton className="h-4 w-5/6 rounded-full" />
            </div>
            <div className="mt-5 flex gap-0.5">
              {Array.from({ length: MAX_RATING }).map((_, star) => (
                <Skeleton key={star} className="h-4 w-4 rounded-sm" />
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t border-line pt-4">
              <Skeleton className="h-4 w-32 rounded-full" />
              <Skeleton className="h-3.5 w-24 rounded-full" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TestimonialsSection({ showHeading = true }) {
  const { items: published } = useMemo(() => getPublishedTestimonials(), []);
  const live = useLiveList(getTestimonials, mapTestimonialRecord, published);
  const items = live.live ? live.items : published;

  return (
    <section id="testimonials" className="scroll-mt-24 py-16 sm:py-24">
      <Container>
        {showHeading ? (
          <SectionHeading
            eyebrow="Guest Stories"
            title="What our guests say"
            subtitle="A few words from the people who stayed with us and came back."
          />
        ) : null}

        {/* Only skeleton when the API is actually being hit; a failed or empty
            response keeps the published set in place (never a blank section). */}
        {live.loading ? (
          <div role="status" aria-live="polite">
            <span className="sr-only">Loading guest stories…</span>
            <TestimonialsSkeleton />
          </div>
        ) : (
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((testimonial, index) => {
              const rating = getTestimonialRating(testimonial);
              return (
                <li key={testimonial.id ?? index} className="h-full">
                  <Reveal delay={(index % 3) * 80} className="h-full">
                    <article className="flex h-full flex-col rounded-3xl border border-line bg-snow p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                      <QuoteIcon className="h-7 w-7 text-cafe/60" />

                      <p className="mt-4 flex-1 leading-relaxed text-muted">
                        {testimonial.quote}
                      </p>

                      <div
                        className="mt-5 flex items-center gap-0.5 text-cafe"
                        role="img"
                        aria-label={`Rated ${rating} out of ${MAX_RATING}`}
                      >
                        {Array.from({ length: MAX_RATING }).map((_, star) => (
                          <StarIcon
                            key={star}
                            filled={star < rating}
                            className="h-4 w-4"
                          />
                        ))}
                      </div>

                      <div className="mt-4 border-t border-line pt-4">
                        <p className="font-semibold text-text">
                          {testimonial.name}
                        </p>
                        {testimonial.location ? (
                          <p className="text-sm text-muted">
                            {testimonial.location}
                          </p>
                        ) : null}
                        {testimonial.context ? (
                          <p className="mt-1 text-xs uppercase tracking-wide text-muted">
                            {testimonial.context}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </section>
  );
}
