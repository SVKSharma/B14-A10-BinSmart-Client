import {
  ClipboardCheckIcon,
  RecycleIcon,
  ScaleIcon,
  TruckIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/public/section-intro";
import { cn } from "cn";

const BENEFITS = [
  {
    number: "01",
    icon: TruckIcon,
    title: "Doorstep pickup, on your terms",
    description:
      "Choose the materials in your bag, your neighbourhood and a time that suits your household. No queues and no carrying sacks across town.",
    tile: "bg-signal text-signal-foreground",
  },
  {
    number: "02",
    icon: ScaleIcon,
    title: "Prices tied to verified weight",
    description:
      "Each material has a clear per-kilogram rate. Every amount is calculated from the weight recorded at handover, so the number at the door is the number you see.",
    tile: "bg-sky text-sky-foreground",
  },
  {
    number: "03",
    icon: ClipboardCheckIcon,
    title: "A handover you can follow",
    description:
      "Requests, approvals, collections and payments each have a visible status. You always know what has happened and what comes next.",
    tile: "bg-clay text-clay-foreground",
  },
  {
    number: "04",
    icon: RecycleIcon,
    title: "A second life in view",
    description:
      "Sorted material moves on to recycling, and the outcome is recorded. The loop stays honest from your doorstep to its next use.",
    tile: "bg-accent text-accent-foreground",
  },
] as const;

/**
 * Home section 3: the practical reasons households choose Bin Smart. Written
 * around the real platform flow — no invented counts, ratings or savings.
 */
export function HomeWhyChooseUs() {
  return (
    <section
      aria-labelledby="home-why-title"
      className="scroll-mt-24 py-20 sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionIntro
              id="home-why-title"
              eyebrow="03 · Why choose Bin Smart"
              title={
                <>
                  Cleaner doorsteps.{" "}
                  <span className="marker-highlight">Clearer handovers.</span>
                </>
              }
              description="In a dense city, waste doesn't disappear at the kerb. Bin Smart turns every pickup into a traceable handover — from your door to its next use."
            />

            <Reveal delay={0.08} className="mt-8">
              <figure className="relative overflow-hidden rounded-[2rem] bg-signal p-6 text-signal-foreground ring-1 ring-foreground/10 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-10 size-36 rounded-full border-[14px] border-foreground/10"
                />
                <p className="metric text-[11px] font-medium tracking-[0.2em] uppercase opacity-70">
                  Field note / 001
                </p>
                <blockquote className="mt-3 max-w-sm font-display text-2xl leading-[1.12] font-semibold tracking-[-0.03em] text-balance">
                  &ldquo;Waste isn&apos;t the end of the line. It&apos;s a
                  handover.&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-2 text-sm font-medium">
                  <RecycleIcon aria-hidden="true" className="size-4" />
                  Every pickup leaves a record.
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <li key={benefit.number}>
                <Reveal delay={index * 0.055} className="h-full">
                  <article className="group flex h-full flex-col rounded-[2rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10 transition-[box-shadow,border-color] duration-300 hover:shadow-[0_24px_50px_-36px_rgba(16,35,27,0.45)] sm:p-7">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-12 items-center justify-center rounded-2xl ring-1 ring-foreground/10",
                          benefit.tile,
                        )}
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="metric text-[11px] font-medium tracking-[0.18em] text-muted-foreground/70">
                        {benefit.number}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-[1.4rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
                      {benefit.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
