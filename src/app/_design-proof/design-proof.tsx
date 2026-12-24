"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRightIcon,
  BellIcon,
  CheckIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  InfoIcon,
  LeafIcon,
  RecycleIcon,
  SearchIcon,
  SparklesIcon,
  TruckIcon,
  TriangleAlertIcon,
  WalletIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo, BrandMark } from "@/components/brand/brand-logo";
import { AuthNavActions } from "@/components/auth/auth-nav-actions";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatusBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";

const formatKg = (value: number) => `${new Intl.NumberFormat("en-US").format(value)} kg`;
const formatPercent = (value: number) => `${value}%`;
const formatTaka = (value: number) =>
  `৳ ${new Intl.NumberFormat("en-US").format(value)}`;

const SWATCHES = [
  { name: "Canvas", token: "--background", className: "bg-background", note: "Warm paper · night garden" },
  { name: "Surface", token: "--card", className: "bg-card", note: "Cards, sheets, tables" },
  { name: "Ink", token: "--foreground", className: "bg-foreground", note: "Primary text" },
  { name: "Primary", token: "--primary", className: "bg-primary", note: "Main actions" },
  { name: "Signal lime", token: "--signal", className: "bg-signal", note: "Highlights, selected states" },
  { name: "Clay", token: "--clay", className: "bg-clay", note: "Warnings · operator accent" },
  { name: "Data blue", token: "--data-blue", className: "bg-data-blue", note: "Charts · informational" },
  { name: "Sky", token: "--sky", className: "bg-sky", note: "Diagrams · admin accent" },
] as const;

const ZONE_ITEMS = {
  dhanmondi: "Dhanmondi",
  gulshan: "Gulshan",
  mirpur: "Mirpur",
  uttara: "Uttara",
} as const;

const STATUS_SAMPLES = [
  { tone: "info", label: "Requested", icon: <ClockIcon aria-hidden="true" /> },
  { tone: "warning", label: "Scheduled", icon: <TruckIcon aria-hidden="true" /> },
  { tone: "neutral", label: "Awaiting payment", icon: <WalletIcon aria-hidden="true" /> },
  { tone: "success", label: "Paid", icon: <CircleCheckIcon aria-hidden="true" /> },
  { tone: "danger", label: "Rejected", icon: <CircleAlertIcon aria-hidden="true" /> },
  { tone: "signal", label: "New", icon: <SparklesIcon aria-hidden="true" /> },
] as const;

function SectionHeading({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
          Section {index}
        </p>
        <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{title}</h2>
      </div>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

export function DesignProof() {
  const [submitting, setSubmitting] = useState(false);

  function handleProofSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      toast.success("Sample form submitted", {
        description: "This is a design-system preview — no API call was made.",
      });
    }, 900);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border/80">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-8">
          <span className="shrink-0">
            <BrandLogo className="hidden sm:inline-flex" />
            <BrandLogo showWordmark={false} className="sm:hidden" markClassName="size-9" />
          </span>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Badge variant="outline" className="hidden lg:inline-flex">
              Field guide · v0.1
            </Badge>
            <AuthNavActions />
            <ThemeToggle className="size-9" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 sm:px-8">
        {/* Hero */}
        <section className="grid items-end gap-10 pt-10 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16">
          <div>
            <div className="mb-5 inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-signal ring-1 ring-foreground/20" />
              Circular City Field Notes
            </div>
            <h1 className="text-5xl leading-[0.96] font-semibold tracking-[-0.045em] text-balance sm:text-6xl xl:text-7xl">
              A field guide for the city&apos;s{" "}
              <span className="marker-highlight">second life.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              An editorial system for Bin Smart&apos;s smart waste collection and recycling
              platform — warm paper, botanical ink, lime markers and clear evidence of every
              handover.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button render={<a href="#components" />}>
                Explore components
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              </Button>
              <a href="#tokens" className={buttonVariants({ variant: "outline" })}>
                View tokens
              </a>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Typography: Bricolage Grotesque · Instrument Sans · Geist Mono. Theme follows your
              system until you choose light or dark.
            </p>
          </div>

          <Reveal delay={0.05}>
            <Card className="gap-0 overflow-hidden rounded-3xl border border-border p-0 shadow-sm">
              <div className="flex items-center justify-between gap-3 bg-signal px-5 py-3.5 text-signal-foreground">
                <span className="font-display text-base font-semibold tracking-tight">
                  Material flow, made visible.
                </span>
                <RecycleIcon aria-hidden="true" className="size-5" />
              </div>
              <div className="space-y-6 p-6">
                <div className="flex items-start gap-4">
                  <BrandMark className="size-16" />
                  <div>
                    <p className="metric text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                      Field note / 001
                    </p>
                    <p className="mt-1.5 font-display text-2xl leading-[1.15] font-medium tracking-[-0.025em]">
                      Waste isn&apos;t the end of the line. It&apos;s a handover.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-muted/70 p-3">
                    <p className="metric text-lg font-medium">
                      <CountUp value={12480} formatValue={formatKg} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Collected</p>
                  </div>
                  <div className="rounded-2xl bg-muted/70 p-3">
                    <p className="metric text-lg font-medium">
                      <CountUp value={68} formatValue={formatPercent} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Recovered</p>
                  </div>
                  <div className="rounded-2xl bg-muted/70 p-3">
                    <p className="metric text-lg font-medium">
                      <CountUp value={84250} formatValue={formatTaka} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Paid out</p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Sample motion preview only — dashboards use live records, never placeholder
                  numbers.
                </p>
              </div>
            </Card>
          </Reveal>
        </section>

        {/* Tokens */}
        <section id="tokens" className="scroll-mt-8 border-t border-border/80 pt-12">
          <SectionHeading
            index="01"
            title="Colour & type"
            description="Semantic tokens switch between warm daylight and night garden dark mode. Swatches below render from the live CSS variables."
          />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {SWATCHES.map((swatch) => (
              <div
                key={swatch.token}
                className="overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div className={`h-20 w-full border-b border-border ${swatch.className}`} />
                <div className="space-y-1 p-3.5">
                  <p className="text-sm font-medium">{swatch.name}</p>
                  <p className="metric text-[11px] text-muted-foreground">{swatch.token}</p>
                  <p className="text-xs leading-snug text-muted-foreground">{swatch.note}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardDescription className="metric text-[11px] tracking-[0.16em] uppercase">
                  Display · Bricolage Grotesque
                </CardDescription>
                <CardTitle className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em]">
                  Aa
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-display text-2xl leading-tight font-medium tracking-[-0.025em]">
                  Pickups with a paper trail.
                </p>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  Headlines, card titles and editorial moments. Tight tracking, generous leading.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription className="metric text-[11px] tracking-[0.16em] uppercase">
                  Body · Instrument Sans
                </CardDescription>
                <CardTitle className="mt-2 font-sans text-4xl font-medium">Aa</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base leading-relaxed">
                  Clear instructions for customers, operators and administrators at every step of
                  a collection.
                </p>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  Interface text stays at 16px on small screens and relaxes on larger layouts.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription className="metric text-[11px] tracking-[0.16em] uppercase">
                  Data · Geist Mono
                </CardDescription>
                <CardTitle className="metric mt-2 text-4xl font-medium">01</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="metric text-base leading-relaxed">
                  BS-2026-000148
                  <br />
                  12.40 kg · ৳ 1,240.00
                </p>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  Request numbers, weights, fees and metrics use tabular numerals so columns line
                  up.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Components */}
        <section id="components" className="scroll-mt-8 border-t border-border/80 pt-12">
          <SectionHeading
            index="02"
            title="Controls & feedback"
            description="Base UI primitives styled with the Bin Smart palette — generous touch targets, visible focus rings and honest loading states."
          />

          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Buttons & actions</CardTitle>
              <CardDescription>
                One primary action per surface. Focus rings stay visible on every variant.
              </CardDescription>
              <CardAction>
                <Badge variant="secondary">Base UI</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Button>Primary action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Cancel request</Button>
                <Button variant="link">Text link</Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="lg">Large action</Button>
                <Button loading>Saving…</Button>
                <Button disabled>Disabled</Button>
                <Button size="icon" variant="outline" aria-label="Search">
                  <SearchIcon aria-hidden="true" />
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                <span className="mr-1 text-xs font-medium text-muted-foreground">Toasts:</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.success("Pickup request created", {
                      description: "BS-2026-000148 is now awaiting review.",
                    })
                  }
                >
                  <CircleCheckIcon aria-hidden="true" /> Success
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.info("Schedule confirmed", {
                      description: "Your pickup is set for tomorrow, 08:00–12:00.",
                    })
                  }
                >
                  <InfoIcon aria-hidden="true" /> Info
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.warning("Profile incomplete", {
                      description: "Add a phone number to request a pickup.",
                    })
                  }
                >
                  <TriangleAlertIcon aria-hidden="true" /> Warning
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.error("Payment not verified", {
                      description: "The gateway declined this attempt. You can try again.",
                    })
                  }
                >
                  <CircleAlertIcon aria-hidden="true" /> Error
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Form fields</CardTitle>
                <CardDescription>
                  Labels, hints, errors and disabled states share one spacing rhythm.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProofSubmit} className="grid gap-4 sm:grid-cols-2">
                  <FormField id="proof-name" label="Full name" required>
                    <Input name="name" defaultValue="Nusrat Jahan" placeholder="Your name" />
                  </FormField>
                  <FormField
                    id="proof-phone"
                    label="Contact phone"
                    required
                    error="Enter a valid Bangladeshi mobile number (01XXXXXXXXX)."
                  >
                    <Input name="phone" defaultValue="01712" inputMode="tel" />
                  </FormField>
                  <FormField
                    id="proof-zone"
                    label="Pickup area"
                    required
                    description="Only active service areas are listed."
                    className="sm:col-span-2"
                  >
                    <Select items={ZONE_ITEMS} defaultValue="dhanmondi">
                      <SelectTrigger id="proof-zone" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false} sideOffset={6}>
                        <SelectGroup>
                          <SelectLabel>Dhaka service areas</SelectLabel>
                          <SelectItem value="dhanmondi">Dhanmondi</SelectItem>
                          <SelectItem value="gulshan">Gulshan</SelectItem>
                          <SelectItem value="mirpur">Mirpur</SelectItem>
                          <SelectItem value="uttara">Uttara</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField
                    id="proof-notes"
                    label="Pickup notes"
                    description="Optional — gate code, floor, or where the bags will be."
                    className="sm:col-span-2"
                  >
                    <Textarea name="notes" placeholder="e.g. Ask the guard for building 4…" />
                  </FormField>
                  <FormField
                    id="proof-disabled"
                    label="Request number"
                    className="sm:col-span-2"
                  >
                    <Input value="BS-2026-000148" readOnly disabled className="metric" />
                  </FormField>
                  <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                    <Button type="submit" loading={submitting}>
                      {submitting ? "Saving…" : "Save sample draft"}
                    </Button>
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <Spinner label="Loading preview" className="size-3.5" />
                      Spinner primitive
                    </span>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Status & feedback</CardTitle>
                  <CardDescription>
                    Every status pairs an icon and label with its tone — never colour alone.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {STATUS_SAMPLES.map((sample) => (
                      <StatusBadge key={sample.label} tone={sample.tone} icon={sample.icon}>
                        {sample.label}
                      </StatusBadge>
                    ))}
                  </div>
                  <div className="space-y-2" aria-hidden="true">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-20 w-full rounded-xl" />
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/50 px-3.5 py-3 text-sm text-muted-foreground">
                    <Spinner label="Loading field notes" />
                    Loading field notes…
                  </div>
                </CardContent>
                <CardFooter>
                  <AlertDialog>
                    <AlertDialogTrigger
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Open confirm dialog
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel this pickup?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This is a design-system preview. Real cancellation dialogs explain the
                          consequences and keep the request history intact.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep request</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          onClick={() =>
                            toast.message("Confirmation dialog works", {
                              description: "No data was changed in this preview.",
                            })
                          }
                        >
                          Cancel pickup
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>

              <Card size="sm">
                <CardContent className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-sky/35 text-foreground">
                    <BellIcon aria-hidden="true" className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">Notification surface ready</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      Toast, badge and alert-dialog primitives are installed for the dashboard and
                      public pages. Real data wiring arrives with each feature section.
                    </p>
                  </div>
                  <Badge variant="info" className="ml-auto hidden sm:inline-flex">
                    Ready
                  </Badge>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Motion */}
        <section className="mt-12 border-t border-border/80 pt-12">
          <SectionHeading
            index="03"
            title="Motion with restraint"
            description="Scroll reveals run once, last about 320ms and respect prefers-reduced-motion. Content is readable without JavaScript."
          />
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-[#10231B] px-6 py-8 text-[#EAF2E8] ring-1 ring-white/10 sm:px-10 sm:py-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-signal/90 blur-2xl"
              />
              <div className="relative max-w-2xl">
                <p className="metric text-[11px] tracking-[0.2em] text-signal uppercase">
                  Motion primitives
                </p>
                <p className="mt-3 font-display text-3xl leading-tight font-medium tracking-[-0.03em] sm:text-4xl">
                  Reveal on scroll. Count once. Never block a form or hide meaning.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 text-xs">
                  {[
                    "Reveal · 320ms ease-out",
                    "CountUp · final value first",
                    "MotionConfig · reducedMotion=user",
                    "Toasts · pause on hover",
                  ].map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[#EAF2E8]/90"
                    >
                      <CheckIcon aria-hidden="true" className="size-3.5 text-signal" />
                      {item}
                    </span>
                  ))}
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#EAF2E8]/70">
                  <span className="metric text-signal">Request</span>
                  <span aria-hidden="true">→</span>
                  <span className="metric">Collect</span>
                  <span aria-hidden="true">→</span>
                  <span className="metric">Pay</span>
                  <span aria-hidden="true">→</span>
                  <span className="metric">Recover</span>
                  <span className="ml-2 inline-flex items-center gap-1.5">
                    <LeafIcon aria-hidden="true" className="size-3.5 text-signal" />
                    Circular City Field Notes
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-border/80">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <BrandLogo markClassName="size-6" wordmarkClassName="text-base" />
          <p>Temporary Section 2 design proof — replaced by the public Home page in Section 10.</p>
        </div>
      </footer>
    </div>
  );
}
