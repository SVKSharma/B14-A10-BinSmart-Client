import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/public/section-intro";

const INK = "#10231B";
const PAPER = "#F6F2E8";
const CARD = "#FFFDF7";
const LIME = "#C9F26B";
const FOREST = "#155E43";
const CLAY = "#E56B4A";
const SKY = "#72C7D9";

function ArtFrame({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-[1.35rem] border border-[#10231B]/10 bg-[#F6F2E8] p-2.5">
      <svg
        viewBox="0 0 120 84"
        role="img"
        aria-label={label}
        className="h-auto w-full"
      >
        {children}
      </svg>
    </div>
  );
}

const STEPS = [
  {
    number: "01",
    eyebrow: "Submit request",
    title: "Tell us what's ready",
    description:
      "Pick your materials, your pickup area and a preferred time window from your customer dashboard.",
    art: (
      <ArtFrame label="A phone form for a pickup request with a plus sign">
        <circle cx="24" cy="24" r="10" fill={SKY} stroke={INK} strokeWidth="3" />
        <path
          d="M20 24h8M24 20v8"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <rect
          x="36"
          y="9"
          width="48"
          height="64"
          rx="9"
          fill={CARD}
          stroke={INK}
          strokeWidth="3.4"
        />
        <rect x="48" y="19" width="24" height="6" rx="3" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <path
          d="M47 35h26M47 45h19M47 55h23"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.65"
        />
        <circle cx="84" cy="62" r="13" fill={CLAY} stroke={INK} strokeWidth="3.2" />
        <path
          d="M84 56v12M78 62h12"
          fill="none"
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M100 24c4 2 5 6 3 10"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.4"
        />
      </ArtFrame>
    ),
  },
  {
    number: "02",
    eyebrow: "Admin approves",
    title: "A human checks the route",
    description:
      "An administrator reviews the request against active areas and capacity, then approves or suggests a new time.",
    art: (
      <ArtFrame label="A clipboard with an approval check mark">
        <rect x="31" y="13" width="56" height="62" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <rect x="46" y="7" width="26" height="12" rx="5" fill={SKY} stroke={INK} strokeWidth="3" />
        <path
          d="M43 31h32M43 41h24M43 51h14"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.65"
        />
        <circle cx="78" cy="61" r="15" fill={LIME} stroke={INK} strokeWidth="3.2" />
        <path
          d="m71 61 5 5 9-11"
          fill="none"
          stroke={INK}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 23v30M96 34v26"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="2 8"
          opacity="0.45"
        />
      </ArtFrame>
    ),
  },
  {
    number: "03",
    eyebrow: "Operator collects",
    title: "The pickup comes to you",
    description:
      "Your assigned operator arrives in the scheduled window, checks the material and records the handover.",
    art: (
      <ArtFrame label="A collection truck carrying a lime waste bin">
        <path
          d="M10 33h-5M10 43h-7M10 53h-4"
          fill="none"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity="0.45"
        />
        <rect x="18" y="28" width="50" height="36" rx="7" fill={FOREST} stroke={INK} strokeWidth="3.4" />
        <rect x="26" y="16" width="20" height="18" rx="4" fill={LIME} stroke={INK} strokeWidth="2.8" />
        <path d="M31 18v13M36 18v13M41 18v13" fill="none" stroke={INK} strokeWidth="1.7" opacity="0.45" />
        <path d="M68 39h17l12 13v12H68Z" fill={CARD} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
        <path d="M73 44h11l8 8H73Z" fill={SKY} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="36" cy="67" r="8.5" fill={INK} stroke={PAPER} strokeWidth="3" />
        <circle cx="36" cy="67" r="2.6" fill={LIME} />
        <circle cx="82" cy="67" r="8.5" fill={INK} stroke={PAPER} strokeWidth="3" />
        <circle cx="82" cy="67" r="2.6" fill={LIME} />
        <path d="M93 24h10M96 31h12" fill="none" stroke={CLAY} strokeWidth="3" strokeLinecap="round" />
      </ArtFrame>
    ),
  },
  {
    number: "04",
    eyebrow: "Customer pays",
    title: "Weight becomes a clear amount",
    description:
      "The fee is calculated on the verified weight for each material. Review it and pay securely from your dashboard.",
    art: (
      <ArtFrame label="A receipt beside a taka coin">
        <rect x="24" y="13" width="44" height="63" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <path
          d="M34 28h24M34 38h17M34 48h21"
          fill="none"
          stroke={INK}
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path d="M34 61h12" fill="none" stroke={FOREST} strokeWidth="3" strokeLinecap="round" />
        <circle cx="80" cy="55" r="19" fill={LIME} stroke={INK} strokeWidth="3.4" />
        <path
          d="M80 45v20M74 50h9.5a4.2 4.2 0 0 1 0 8.4H74"
          fill="none"
          stroke={INK}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="99" cy="28" r="8" fill={CLAY} stroke={INK} strokeWidth="2.8" />
        <path d="M99 24v8" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </ArtFrame>
    ),
  },
  {
    number: "05",
    eyebrow: "Sorted & recycled",
    title: "Waste returns as material",
    description:
      "Collected material moves to sorting and recycling, where its outcome is recorded so the loop stays visible.",
    art: (
      <ArtFrame label="A circular recycling loop around a leaf">
        <circle cx="60" cy="43" r="31" fill={LIME} stroke={INK} strokeWidth="3.4" />
        <circle
          cx="60"
          cy="43"
          r="23.5"
          fill="none"
          stroke={INK}
          strokeWidth="2.3"
          strokeDasharray="4 7"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M60 28c9 6 9.4 17.5 0 30-9.4-12.5-9-24 0-30Z"
          fill={FOREST}
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M60 36v20M60 44l-6-5M60 50l7-6"
          fill="none"
          stroke={LIME}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M30 26c7-2 12 0 16 4 2 6 0 12-4 16-7 1-12-1-16-5-1-6 1-11 4-15Z"
          fill={CARD}
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="m34 34 8 8M43 33l-9 9" fill="none" stroke={CLAY} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="92" cy="24" r="8" fill={SKY} stroke={INK} strokeWidth="2.8" />
        <path d="M92 28v-8" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="88" y="58" width="13" height="15" rx="3" fill={CLAY} stroke={INK} strokeWidth="2.6" />
      </ArtFrame>
    ),
  },
] as const;

/**
 * Home section 4: the five verified steps of a Bin Smart pickup, each with a
 * custom flat illustration in the Circular City Field Notes palette.
 */
export function HomeHowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="home-how-title"
      className="scroll-mt-24 border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            id="home-how-title"
            eyebrow="04 · How it works"
            title={
              <>
                Five steps from your door to a{" "}
                <span className="marker-highlight">second life.</span>
              </>
            }
            description="No mystery handoffs. Every pickup follows the same visible path — from request and approval through collection, payment and recycling."
          />
          <p className="metric inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-card px-3.5 py-2 text-[11px] tracking-[0.12em] text-muted-foreground uppercase ring-1 ring-foreground/10 lg:self-end">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            One loop, five checkpoints
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 xl:grid-cols-5">
          {STEPS.map((step, index) => (
            <li key={step.number} className="h-full">
              <Reveal delay={index * 0.06} className="h-full">
                <article
                  data-how-step={step.number}
                  className="flex h-full flex-col rounded-[2rem] bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2 px-1 pt-1 pb-3">
                    <span className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
                      Step {step.number}
                    </span>
                    <span className="size-2 rounded-full bg-signal ring-1 ring-foreground/25" aria-hidden="true" />
                  </div>

                  {step.art}

                  <div className="mt-4 flex flex-1 flex-col px-1 pb-1">
                    <p className="text-[11px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
                      {step.eyebrow}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>

        <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground sm:items-center">
          <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-clay sm:mt-0" />
          Amounts shown at payment are calculated by the server from verified weights and active category rates — never estimated in the browser.
        </p>
      </div>
    </section>
  );
}
