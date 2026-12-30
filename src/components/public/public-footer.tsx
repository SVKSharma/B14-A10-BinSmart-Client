import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  RecycleIcon,
} from "lucide-react";
import { cn } from "cn";
import {
  PUBLIC_CONTACT,
  PUBLIC_LEGAL_LINKS,
  PUBLIC_QUICK_LINKS,
  PUBLIC_SOCIALS,
  getCategoryHref,
} from "@/lib/public-config";
import { getPublicCategories } from "@/lib/public-api";
import { BrandMark } from "@/components/brand/brand-logo";
import { FooterYear } from "@/components/public/footer-year";
import { PublicAutoRefresh } from "@/components/public/retry-button";
import { SocialIcon } from "@/components/public/social-icon";

const footerLinkClass =
  "rounded-sm text-sm text-[#F6F2E8]/70 underline-offset-4 transition-colors hover:text-[#C9F26B] hover:underline focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10231B] focus-visible:outline-none motion-reduce:transition-none";

const footerIconLinkClass =
  "inline-flex size-10 items-center justify-center rounded-full border border-[#F6F2E8]/15 text-[#F6F2E8]/80 transition-colors hover:border-[#C9F26B] hover:bg-[#C9F26B] hover:text-[#10231B] focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10231B] focus-visible:outline-none motion-reduce:transition-none";

function FooterCategoryLinksSkeleton() {
  return (
    <div role="status" aria-label="Loading waste categories" className="space-y-3">
      {[72, 58, 64, 50, 66, 54].map((width, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="h-3.5 rounded-full bg-[#F6F2E8]/10"
          style={{ width: `${width}%` }}
        />
      ))}
      <span className="sr-only">Loading waste categories…</span>
    </div>
  );
}

async function FooterCategoryLinks() {
  const result = await getPublicCategories();

  if (!result.ok) {
    return (
      <>
        <PublicAutoRefresh />
        <p className="text-sm leading-relaxed text-[#F6F2E8]/55">
          The category list couldn&apos;t load.{" "}
          <Link href={getCategoryHref()} className={footerLinkClass}>
            Browse categories
          </Link>
        </p>
      </>
    );
  }

  if (result.data.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-[#F6F2E8]/55">
        No waste categories are open for collection right now.
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {result.data.map((category) => (
        <li key={category.id}>
          <Link
            href={getCategoryHref(category.slug)}
            className={cn(footerLinkClass, "group inline-flex items-center gap-1.5")}
          >
            {category.name}
            <ArrowUpRightIcon
              aria-hidden="true"
              className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function FooterColumnTitle({ children }: { children: string }) {
  return (
    <h2 className="metric text-[11px] font-medium tracking-[0.2em] text-[#C9F26B] uppercase">
      {children}
    </h2>
  );
}

/**
 * Public ink footer: brand + description, quick navigation, dynamic active
 * category links (loaded at request time inside their own Suspense boundary),
 * placeholder contact details and legal links.
 */
export function PublicFooter() {
  return (
    <footer
      data-slot="public-footer"
      className="mt-auto border-t border-[#F6F2E8]/10 bg-[#10231B] text-[#F6F2E8]"
    >
      {/* Oversized drifting wordmark — opens the footer, decorative and hidden from assistive tech. */}
      <div
        aria-hidden="true"
        className="relative overflow-hidden border-b border-[#F6F2E8]/10 pt-4 pb-1 select-none"
      >
        <div className="animate-wordmark-drift flex w-max font-display text-[21vw] leading-[0.76] font-semibold tracking-[-0.06em] text-[#F6F2E8]/[0.055] whitespace-nowrap">
          {[0, 1].map((group) => (
            <span key={group} className="inline-flex shrink-0 items-baseline">
              <span>Bin Smart</span>
              <span className="mx-[0.14em] text-[#C9F26B]/20">·</span>
              <span>Bin Smart</span>
              <span className="mx-[0.14em] text-[#C9F26B]/20">·</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="Bin Smart home"
              className="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#10231B]"
            >
              <span className="inline-flex items-center gap-2.5">
                <BrandMark className="size-10" />
                <span className="font-display text-[1.375rem] leading-none font-semibold tracking-[-0.035em] text-[#F6F2E8]">
                  Bin <span className="text-[#C9F26B]">Smart</span>
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F6F2E8]/70">
              Doorstep waste collection and recycling for households across
              Bangladesh — simple pickups, verified weights and a clear second
              life for every material.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {PUBLIC_SOCIALS.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Bin Smart on ${social.label} (opens in a new tab)`}
                  className={footerIconLinkClass}
                >
                  <SocialIcon id={social.id} className="size-[1.05rem]" />
                </a>
              ))}
            </div>

            <p className="metric mt-7 inline-flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#F6F2E8]/60 uppercase">
              <RecycleIcon aria-hidden="true" className="size-4 text-[#C9F26B]" />
              Smarter waste collection for Bangladesh
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <FooterColumnTitle>Quick links</FooterColumnTitle>
              <ul className="mt-4 space-y-2.5">
                {PUBLIC_QUICK_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={footerLinkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <FooterColumnTitle>Waste categories</FooterColumnTitle>
              <div className="mt-4">
                <Suspense fallback={<FooterCategoryLinksSkeleton />}>
                  <FooterCategoryLinks />
                </Suspense>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <FooterColumnTitle>Contact</FooterColumnTitle>
              <ul className="mt-4 space-y-3 text-sm text-[#F6F2E8]/70">
                <li className="flex items-start gap-2.5">
                  <MailIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[#C9F26B]"
                  />
                  <a
                    href={`mailto:${PUBLIC_CONTACT.email}`}
                    className={footerLinkClass}
                  >
                    {PUBLIC_CONTACT.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <PhoneIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[#C9F26B]"
                  />
                  <span>{PUBLIC_CONTACT.phone}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPinIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[#C9F26B]"
                  />
                  <span>{PUBLIC_CONTACT.location}</span>
                </li>
              </ul>
              <p className="mt-5 text-xs leading-relaxed text-[#F6F2E8]/60">
                Pickup updates and request details are available in your
                signed-in dashboard.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#F6F2E8]/10 pt-6 text-xs text-[#F6F2E8]/55 sm:flex-row sm:items-center sm:justify-between">
          <Suspense fallback={<p>© Bin Smart. All rights reserved.</p>}>
            <p>
              © <FooterYear /> Bin Smart. All rights reserved.
            </p>
          </Suspense>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {PUBLIC_LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-sm underline-offset-4 transition-colors hover:text-[#C9F26B] hover:underline focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10231B] focus-visible:outline-none"
              >
                {link.label}
              </Link>
            ))}
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span>Built for cleaner neighbourhoods.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
