import {
  ArrowDownIcon,
  DropletsIcon,
  LayersIcon,
  RecycleIcon,
  ScaleIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { FieldBackdrop } from "@/components/fx/field-backdrop";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const PREP_NOTES = [
  {
    icon: DropletsIcon,
    title: "Rinse and drain",
    description:
      "Empty and rinse bottles, jars and cans. Keeping food and liquid out of dry recycling protects the whole load.",
    tile: "bg-sky text-sky-foreground",
  },
  {
    icon: LayersIcon,
    title: "Keep streams apart",
    description:
      "Plastic, paper, glass, metal, organic and e-waste each follow a different route. Keeping them separate at home protects their value.",
    tile: "bg-signal text-signal-foreground",
  },
  {
    icon: ShoppingBagIcon,
    title: "Reuse before you recycle",
    description:
      "Recycling is the last step, not the first. Refill, repair and pass things on before you recycle.",
    tile: "bg-clay text-clay-foreground",
  },
] as const;

const AFTER_HANDOVER = [
  {
    icon: TruckIcon,
    label: "Doorstep collection",
    detail: "Your sorted material is picked up from your address.",
  },
  {
    icon: ScaleIcon,
    label: "Weighed & recorded",
    detail: "Each material is weighed and logged on your request.",
  },
  {
    icon: LayersIcon,
    label: "Sorted by material",
    detail: "Clean streams are separated so every material takes its best route.",
  },
  {
    icon: RecycleIcon,
    label: "Back in circulation",
    detail: "Recovered material becomes feedstock for something new.",
  },
] as const;

/**
 * Home section 5: a forest-green awareness spread covering how to prepare
 * material, why separating streams matters and what happens after handover.
 */
export function HomeRecyclingAwareness() {
  return (
    <section
      id="recycling-awareness"
      aria-labelledby="home-recycling-title"
      data-field-tone="dark"
      className="field-zone relative isolate scroll-mt-24 overflow-hidden bg-[#155E43] text-[#F6F2E8]"
    >
      <FieldBackdrop />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 -z-10 size-[420px] rounded-full bg-[#C9F26B]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-20 -z-10 size-[360px] rounded-full bg-[#72C7D9]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-[8%] hidden size-44 rounded-full border-[22px] border-[#F6F2E8]/5 lg:block"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="max-w-xl">
              <p className="metric text-xs font-medium tracking-[0.2em] text-[#C9F26B] uppercase">
                09 · Recycling awareness
              </p>
              <h2
                id="home-recycling-title"
                className="mt-3 font-display text-3xl leading-[1.04] font-semibold tracking-[-0.035em] text-balance text-[#F6F2E8] sm:text-4xl lg:text-5xl"
              >
                Recycling starts{" "}
                <span className="text-[#C9F26B]">before the truck</span>{" "}
                arrives.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[#F6F2E8]/85 sm:text-lg">
                The cleanest load is the one sorted at home. A few minutes at
                the kitchen bin keep more material in circulation and out of
                landfill.
              </p>
              <p className="mt-5 border-l-2 border-[#C9F26B]/70 pl-4 font-display text-lg leading-snug font-medium tracking-[-0.02em] text-[#F6F2E8] sm:text-xl">
                The city we leave behind is the one we sort for today.
              </p>
            </div>

            <Reveal delay={0.06} className="mt-8">
              <div className="premium-card premium-card-dark rounded-[2rem] border border-[#F6F2E8]/15 bg-[#0F4A35] p-5 sm:p-6">
                <p className="metric text-[11px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
                  Three habits that make a difference
                </p>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed font-medium text-[#F6F2E8]/80">
                  <li className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#C9F26B]" />
                    Rinse food containers so paper and plastic stay clean.
                  </li>
                  <li className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#C9F26B]" />
                    Keep batteries, chargers and bulbs out of everyday bins.
                  </li>
                  <li className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#C9F26B]" />
                    Flatten boxes and squash bottles to make room for more.
                  </li>
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="#sorting-guide"
                    className={cn(
                      buttonVariants({ variant: "default", size: "default" }),
                      "bg-[#C9F26B] text-[#10231B] hover:bg-[#C9F26B]/90",
                    )}
                  >
                    Open the sorting guide
                    <ArrowDownIcon aria-hidden="true" />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <ul className="grid gap-4 sm:grid-cols-3">
              {PREP_NOTES.map((note, index) => {
                const Icon = note.icon;
                return (
                  <li key={note.title} className="h-full">
                    <Reveal delay={index * 0.06} className="h-full">
                      <article className="premium-card premium-card-dark flex h-full flex-col rounded-[2rem] border border-[#F6F2E8]/15 bg-[#0F4A35]/85 p-5 transition-colors duration-300 hover:border-[#C9F26B]/35 motion-reduce:transition-none">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-10 items-center justify-center rounded-2xl ring-1 ring-[#10231B]/15",
                              note.tile,
                            )}
                          >
                            <Icon className="size-[1.15rem]" />
                          </span>
                          <span className="metric text-[10px] tracking-[0.16em] text-[#F6F2E8]/45 uppercase">
                            0{index + 1}
                          </span>
                        </div>
                        <h3 className="mt-4 font-display text-xl leading-[1.1] font-semibold tracking-[-0.03em] text-[#F6F2E8]">
                          {note.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed font-medium text-[#F6F2E8]/80">
                          {note.description}
                        </p>
                      </article>
                    </Reveal>
                  </li>
                );
              })}
            </ul>

            <Reveal delay={0.12}>
              <div className="premium-card premium-card-dark rounded-[2rem] border border-[#C9F26B]/25 bg-[#10231B] p-5 sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="metric text-[11px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
                      After pickup
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-[#F6F2E8]">
                      What happens to your materials after pickup
                    </h3>
                  </div>
                  <p className="metric shrink-0 text-[11px] tracking-[0.12em] text-[#F6F2E8]/80 uppercase">
                    From doorstep to new material
                  </p>
                </div>

                <div className="relative mt-6">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[1.125rem] right-5 left-5 hidden border-t border-dashed border-[#C9F26B]/30 lg:block"
                  />
                  <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {AFTER_HANDOVER.map((step, index) => {
                      const Icon = step.icon;
                      return (
                        <li key={step.label} className="relative">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#C9F26B] text-[#10231B]"
                            >
                              <Icon className="size-4" />
                            </span>
                            <span className="metric text-[11px] tracking-[0.16em] text-[#F6F2E8]/80 uppercase">
                              0{index + 1}
                            </span>
                          </div>
                          <p className="mt-3 text-sm font-semibold text-[#F6F2E8]">
                            {step.label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed font-medium text-[#F6F2E8]/80">
                            {step.detail}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
