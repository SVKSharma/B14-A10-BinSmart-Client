import { MailIcon, PlusIcon } from "lucide-react";
import { FieldBackdrop } from "@/components/fx/field-backdrop";
import { PUBLIC_CONTACT } from "@/lib/public-config";
import { PUBLIC_FAQ_ITEMS } from "@/lib/public-content";

/**
 * Section 13: accessible FAQ built on native <details name="…"> so the
 * accordion still opens and closes without JavaScript. Answers reflect the
 * real platform rules — including that public registration is customer-only
 * and operators are created by an administrator.
 */
export function HomeFaq() {
  return (
    <section
      id="faq"
      aria-labelledby="home-faq-title"
      className="field-zone scroll-mt-24 overflow-hidden border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <FieldBackdrop />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
              13 · Frequently asked questions
            </p>
            <h2
              id="home-faq-title"
              className="mt-3 font-display text-3xl leading-[1.04] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl"
            >
              Everything you need to know{" "}
              <span className="marker-highlight">before pickup day.</span>
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              Clear answers on materials, coverage, payment and joining the
              crew — with no hidden steps.
            </p>

            <div className="premium-card mt-7 rounded-[2rem] bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
              <p className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
                Still have a question?
              </p>
              <p className="mt-2 text-sm leading-relaxed font-medium text-muted-foreground">
                Ask about pickups, partnerships or joining the collection
                crew. We usually reply within one working day.
              </p>
              <a
                href={`mailto:${PUBLIC_CONTACT.email}?subject=Question%20about%20Bin%20Smart`}
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none motion-reduce:transition-none"
              >
                <MailIcon aria-hidden="true" className="size-4" />
                Talk to us
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="space-y-3">
            {PUBLIC_FAQ_ITEMS.map((item, index) => (
              <details
                key={item.id}
                name="binsmart-home-faq"
                open={index === 0}
                data-faq-item={item.id}
                className="premium-card premium-card--scroll group overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-foreground/10 transition-[box-shadow,background-color] duration-300 open:ring-primary/30 motion-reduce:transition-none"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:px-6 [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-lg leading-snug font-semibold tracking-[-0.02em] text-foreground sm:text-xl">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    data-faq-icon
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground ring-1 ring-foreground/10 transition-[transform,background-color,color] duration-300 motion-reduce:transition-none"
                  >
                    <PlusIcon className="size-4" />
                  </span>
                </summary>
                <div
                  data-faq-panel
                  className="px-5 pb-6 text-sm leading-relaxed font-medium text-muted-foreground sm:px-6 sm:pr-14"
                >
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
