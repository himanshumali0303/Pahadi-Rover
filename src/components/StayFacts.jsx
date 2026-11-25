// import { Container } from "@/components/Container";
// import { Reveal } from "@/components/Reveal";
// import { SectionHeading } from "@/components/SectionHeading";
// import { getConfirmedStayFacts } from "@/data/stayFacts";
// /
// export function StayFacts() {
//     const facts = getConfirmedStayFacts();
//     if (facts.length === 0)
//         return null;
//     return (<section className="py-16 sm:py-20">
//       <Container>
//         <Reveal>
//           <SectionHeading eyebrow="Practical Details" title="Know before you go" subtitle="The practical details, so you can plan your trip without a string of follow-up questions."/>

//           <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//             {facts.map((fact) => {
//             const Icon = fact.icon;
//             return (<li key={fact.id} className="flex items-start gap-3 rounded-2xl border border-line bg-snow p-5">
//                   <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pahadi/10 text-pahadi" aria-hidden="true">
//                     <Icon className="h-5 w-5"/>
//                   </span>
//                   <div className="min-w-0">
//                     <p className="text-xs font-semibold uppercase tracking-wide text-muted">
//                       {fact.label}
//                     </p>
//                     <p className="mt-1 text-sm leading-relaxed text-text">
//                       {fact.value}
//                     </p>
//                   </div>
//                 </li>);
//         })}
//           </ul>
//         </Reveal>
//       </Container>
//     </section>);
// }


import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { getConfirmedStayFacts } from "@/data/stayFacts";
import { facilities } from "@/data/whyChooseUs";

export function StayFacts() {
    const facts = getConfirmedStayFacts();
    if (facts.length === 0)
        return null;
    return (<section className="py-16 sm:py-20">
      <Container>
        <Reveal>
          <SectionHeading eyebrow="Practical Details" title="Know before you go" subtitle="The practical details, so you can plan your trip without a string of follow-up questions."/>

          {/* <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => {
            const Icon = fact.icon;
            return (<li key={fact.id} className="flex items-start gap-3 rounded-2xl border border-line bg-snow p-5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pahadi/10 text-pahadi" aria-hidden="true">
                    <Icon className="h-5 w-5"/>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {fact.label}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-text">
                      {fact.value}
                    </p>
                  </div>
                </li>);
        })}
          </ul> */}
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
        </Reveal>
      </Container>
    </section>);
}


