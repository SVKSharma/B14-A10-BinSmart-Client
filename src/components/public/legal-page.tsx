import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { PUBLIC_CONTACT } from "@/lib/public-config";

export interface LegalSectionItem {
  id: string;
  heading: string;
  content: ReactNode;
}

interface LegalPageProps {
  slot: "privacy-page" | "terms-page";
  page: "privacy" | "terms";
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  updated: string;
  updatedDateTime: string;
  intro: ReactNode;
  sections: readonly LegalSectionItem[];
}

/**
 * Shared editorial layout for the public Privacy Policy and Terms pages:
 * concise original copy, sticky section index and a clear contact route.
 */
export function LegalPage({
  slot,
  page,
  eyebrow,
  title,
  description,
  updated,
  updatedDateTime,
  intro,
  sections,
}: LegalPageProps) {
  return (
    <article data-slot={slot} data-legal-page={page}>
      <PublicPageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
      />

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:py-18">
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <nav
              aria-label={`${page === "privacy" ? "Privacy Policy" : "Terms & Conditions"} sections`}
              className="rounded-[2rem] bg-card p-5 text-card-foreground ring-1 ring-foreground/10 sm:p-6"
            >
              <p className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
                On this page
              </p>
              <ol className="mt-4 space-y-1.5">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none motion-reduce:transition-none"
                    >
                      <span
                        aria-hidden="true"
                        className="metric mt-0.5 text-[11px] text-primary/80"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="leading-snug">{section.heading}</span>
                    </a>
                  </li>
                ))}
              </ol>
              <p className="mt-5 border-t border-border/70 pt-4 text-xs leading-relaxed text-muted-foreground">
                Last updated{" "}
                <time dateTime={updatedDateTime} className="font-medium text-foreground">
                  {updated}
                </time>
              </p>
            </nav>

            <div className="mt-4 rounded-[2rem] bg-signal p-5 text-signal-foreground ring-1 ring-foreground/10 sm:p-6">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-xl bg-[#10231B] text-[#C9F26B]"
              >
                <ShieldCheckIcon className="size-5" />
              </span>
              <h2 className="mt-4 font-display text-xl leading-tight font-semibold tracking-[-0.03em]">
                Questions about this page?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-signal-foreground/80">
                Reach the Bin Smart team using the contact details below and
                we&apos;ll point you to the right process.
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href={`mailto:${PUBLIC_CONTACT.email}`}
                    className="inline-flex items-center gap-2 font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-signal focus-visible:outline-none"
                  >
                    <MailIcon aria-hidden="true" className="size-4" />
                    {PUBLIC_CONTACT.email}
                  </a>
                </li>
                <li className="inline-flex items-center gap-2">
                  <PhoneIcon aria-hidden="true" className="size-4" />
                  {PUBLIC_CONTACT.phone}
                </li>
              </ul>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-8">
          <div className="rounded-[2rem] border border-primary/15 bg-accent/60 p-5 sm:p-6">
            <p className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
              In short
            </p>
            <div className="mt-2 text-sm leading-relaxed text-foreground sm:text-base">
              {intro}
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {sections.map((section, index) => (
              <Reveal key={section.id} delay={Math.min(index * 0.03, 0.18)}>
                <section
                  id={section.id}
                  aria-labelledby={`${section.id}-title`}
                  className="scroll-mt-28 rounded-[2rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10 sm:p-8"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="metric mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-primary"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h2
                        id={`${section.id}-title`}
                        className="font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance"
                      >
                        {section.heading}
                      </h2>
                      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                        {section.content}
                      </div>
                    </div>
                  </div>
                </section>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <Link
              href={page === "privacy" ? "/terms" : "/privacy"}
              className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              {page === "privacy" ? "Read Terms & Conditions" : "Read Privacy Policy"}
              <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
            </Link>
            <Link
              href="/"
              className="underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
