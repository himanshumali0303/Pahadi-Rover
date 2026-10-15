import { Link } from "react-router-dom";
import { Container } from "@/components/Container";
import { Reveal } from "@/components/Reveal";
import {
  ArrowRightIcon,
  CoffeeIcon,
  LeafIcon,
  MountainIcon,
  BedIcon,
} from "@/components/Icons";
const FEATURES = [
  { icon: CoffeeIcon, label: "Cafe on property" },
  { icon: BedIcon, label: "Comfortable stay" },
  { icon: MountainIcon, label: "Mountain atmosphere" },
  { icon: LeafIcon, label: "Local hospitality" },
];
export function IntroSection() {
  return (
    <section id="welcome" className="scroll-mt-24 py-16 sm:py-24">
      <Container className="grid items-center gap-12 lg:grid-cols-[48fr_52fr] lg:gap-16 xl:gap-20">
        <Reveal className="order-2 lg:order-1">
          <div className="relative">
            <div className="overflow-hidden rounded-[28px_0_28px_0] sm:rounded-[40px_ 0_40px_0_] lg:rounded-[44px_0_44px_0]">
              <img
                src="/cafe/cafe-04.jpg"
                alt="Arriving at Pahadi Rovers"
                width={440}
                height={400}
                className="aspect-[4/5] h-[400px] w-full object-cover"
                loading="lazy"
              />
            </div>
            {/* <div className="absolute bottom-4 right-4 rounded-2xl border border-line/80 bg-snow/95 px-4 py-3 shadow-sm backdrop-blur-sm sm:bottom-6 sm:right-6 sm:px-5 sm:py-4 lg:-bottom-5 lg:-right-5"> */}
            {/* <p className="font-display text-lg font-semibold text-pahadi sm:text-2xl">
                Pahadi
              </p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted sm:text-xs sm:tracking-[0.2em]">
                in the heart of Himachal
              </p> */}
            {/* </div> */}
          </div>
        </Reveal>

        <Reveal className="order-1 lg:order-2" delay={100}>
          {/* <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
            Welcome
          </p> */}
          <h2 className="mt-4 max-w-xl text-balance font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            Welcome to Pahadi Rovers
          </h2>
          <p className="mt-5 max-w-xl text-pretty leading-relaxed text-muted sm:text-lg">
            Whether you&apos;re stopping by for a cup of coffee or staying for a
            few nights, Pahadi Rovers is a place to relax, recharge and
            experience the mountains at your own pace.
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
            {FEATURES.map((feature) => (
              <li
                key={feature.label}
                className="flex items-center gap-3 rounded-xl border border-line bg-snow px-4 py-3.5 text-sm font-medium text-text transition-colors duration-200 hover:border-pahadi/30 hover:bg-pahadi/[0.04]"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pahadi/10 text-pahadi">
                  <feature.icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0">{feature.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-9">
            <Link
              to="/about"
              className="group inline-flex items-center gap-2 border-b border-pahadi/30 pb-1 text-sm font-semibold text-pahadi transition-colors duration-200 hover:border-pahadi hover:text-pahadi-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
            >
              Read our story
              <ArrowRightIcon className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
