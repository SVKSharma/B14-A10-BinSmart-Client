"use client";

import Marquee from "react-fast-marquee";
import { CheckIcon, MapPinIcon } from "lucide-react";
import { useHydratedReducedMotion } from "@/components/motion/use-hydrated-reduced-motion";
import { cn } from "cn";
import {
  PUBLIC_TRUSTED_BY,
  TRUST_PROMISES,
  type ShowcasePartner,
} from "@/lib/public-content";
import type { PublicArea } from "@/lib/public-types";

const ACCENT_STYLES: Record<ShowcasePartner["accent"], string> = {
  lime: "bg-signal text-signal-foreground",
  sky: "bg-sky text-sky-foreground",
  clay: "bg-clay text-clay-foreground",
  forest: "bg-primary text-primary-foreground",
};

function PartnerCard({ partner }: { partner: ShowcasePartner }) {
  return (
    <div className="premium-card mx-2.5 inline-flex items-center gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-foreground/10">
      <span
        aria-hidden="true"
        className={cn(
          "metric flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-semibold tracking-wide",
          ACCENT_STYLES[partner.accent],
        )}
      >
        {partner.monogram}
      </span>
      <span className="text-left">
        <span className="block text-sm font-semibold whitespace-nowrap text-foreground">
          {partner.name}
        </span>
        <span className="block text-[11px] font-medium whitespace-nowrap text-muted-foreground">
          {partner.role}
        </span>
      </span>
    </div>
  );
}

function PromiseChip({ label }: { label: string }) {
  return (
    <span className="mx-2.5 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-xs font-medium whitespace-nowrap text-accent-foreground ring-1 ring-foreground/10">
      <CheckIcon aria-hidden="true" className="size-3.5 text-primary" />
      {label}
    </span>
  );
}

function AreaChip({ area }: { area: PublicArea }) {
  return (
    <span className="mx-2.5 inline-flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-foreground ring-1 ring-foreground/10">
      <MapPinIcon aria-hidden="true" className="size-3.5 text-primary" />
      Pickup in {area.name}, {area.city}
    </span>
  );
}

function TrustTiles({
  areas,
  duplicate = false,
  wrap = false,
}: {
  areas: PublicArea[];
  duplicate?: boolean;
  wrap?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center py-1",
        wrap ? "flex-wrap justify-center gap-y-2 px-5" : "shrink-0",
      )}
      aria-hidden={duplicate ? "true" : undefined}
    >
      {PUBLIC_TRUSTED_BY.map((partner) => (
        <PartnerCard key={`partner-${partner.id}`} partner={partner} />
      ))}
      {areas.slice(0, 6).map((area) => (
        <AreaChip key={`area-${area.id}`} area={area} />
      ))}
      {TRUST_PROMISES.map((promise) => (
        <PromiseChip key={`promise-${promise}`} label={promise} />
      ))}
    </div>
  );
}

export function TrustMarquee({ areas }: { areas: PublicArea[] }) {
  const reduceMotion = useHydratedReducedMotion();

  if (reduceMotion) {
    return <TrustTiles areas={areas} wrap />;
  }

  return (
    <div
      className="relative overflow-hidden"
      role="group"
      aria-label="Showcase partner network and live pickup neighbourhoods"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background to-transparent sm:w-24"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background to-transparent sm:w-24"
      />
      <Marquee
        direction="left"
        speed={30}
        autoFill
        pauseOnHover
        gradient={false}
      >
        <TrustTiles areas={areas} />
      </Marquee>
    </div>
  );
}
