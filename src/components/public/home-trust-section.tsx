import { Suspense } from "react";
import { HandshakeIcon } from "lucide-react";
import { FieldBackdrop } from "@/components/fx/field-backdrop";
import { TrustMarquee } from "@/components/public/trust-marquee";
import { PublicAutoRefresh } from "@/components/public/retry-button";
import { SHOWCASE_DISCLOSURE } from "@/lib/public-content";
import { getPublicAreas } from "@/lib/public-api";

function TrustSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading partner network"
      className="flex items-center gap-3 overflow-hidden py-2"
    >
      {[0, 1, 2, 3, 4].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="flex h-[4.25rem] w-56 shrink-0 items-center gap-3 rounded-2xl bg-card px-4 ring-1 ring-foreground/10"
        >
          <span className="size-10 shrink-0 rounded-xl bg-muted" />
          <span className="flex-1 space-y-2">
            <span className="block h-3.5 w-4/5 rounded-full bg-muted" />
            <span className="block h-3 w-1/2 rounded-full bg-muted" />
          </span>
        </div>
      ))}
      <span className="sr-only">Loading partner network…</span>
    </div>
  );
}

async function TrustContent() {
  const result = await getPublicAreas();
  return (
    <>
      {!result.ok ? <PublicAutoRefresh /> : null}
      <TrustMarquee areas={result.ok ? result.data : []} />
    </>
  );
}

/** Section 11: showcase partner network mixed with live neighbourhoods. */
export function HomeTrustSection() {
  return (
    <section
      aria-labelledby="home-trust-title"
      className="field-zone scroll-mt-24 overflow-hidden border-y border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <FieldBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
              11 · Our network
            </p>
            <h2
              id="home-trust-title"
              className="mt-3 font-display text-3xl leading-[1.04] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl"
            >
              Trusted{" "}
              <span className="marker-highlight">street by street.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Neighbourhoods, collection crews and recycling partners working
              together to keep valuable materials in use.
            </p>
          </div>
          <p className="premium-card inline-flex max-w-xs shrink-0 items-start gap-2.5 rounded-2xl bg-card p-3.5 text-xs leading-relaxed font-medium text-muted-foreground ring-1 ring-foreground/10">
            <HandshakeIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <span>
              Active pickup areas stream live from the catalog.{" "}
              <span className="font-medium text-foreground">
                {SHOWCASE_DISCLOSURE}
              </span>
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-10 sm:mt-12">
        <Suspense fallback={<div className="mx-auto max-w-7xl px-5 sm:px-8"><TrustSkeleton /></div>}>
          <TrustContent />
        </Suspense>
      </div>
    </section>
  );
}
