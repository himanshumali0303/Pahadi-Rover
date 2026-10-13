import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { facilities } from "@/data/whyChooseUs";

export function WhyStaySection({ showHeading = true }) {
  return (
    <section id="why-choose-us" className="scroll-mt-24 bg-mist/60 py-16 sm:py-24">
      <Container>
        {showHeading ? (
          <Reveal>
            <SectionHeading
              eyebrow="Why Pahadi Rovers"
              title="Why Choose Pahadi Rovers"
              subtitle="There are plenty of places to stay in the hills. Here's what makes staying here worth the detour."
            />
          </Reveal>
        ) : null}

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
          {facilities.map((facility, index) => (
            <Reveal key={facility.id} delay={index * 60}>
              <article className="group flex h-full flex-col items-center justify-start rounded-2xl border border-line bg-snow px-4 py-6 text-center transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-pahadi/30 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-none">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pahadi text-snow transition-colors duration-200 group-hover:bg-pahadi-deep"
                  aria-hidden="true"
                >
                  <facility.icon className="block h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-sm font-semibold leading-snug text-text sm:text-base">
                  {facility.title}
                </h3>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
