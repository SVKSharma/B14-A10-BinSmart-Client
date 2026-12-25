"use client";

import Link from "next/link";
import {
  CircleCheckIcon,
  InboxIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ROLE_LABELS, type UserRole } from "@/lib/auth-types";
import {
  ACCENT_STYLES,
  getRoleNavConfig,
  ROLE_PROFILE_PATHS,
} from "@/lib/dashboard-nav";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";

interface RoleOverviewCopy {
  title: string;
  description: string;
  upcomingTitle: string;
  upcoming: string[];
  emptyTitle: string;
  emptyDescription: string;
}

const ROLE_OVERVIEW: Record<UserRole, RoleOverviewCopy> = {
  customer: {
    title: "Your pickup desk, at a glance.",
    description:
      "Request waste pickups, follow each collection and pay only after the weight is verified. This overview fills with live data as soon as your first request is placed.",
    upcomingTitle: "Pickup tools on the way",
    upcoming: [
      "Request a pickup and pick a collection window",
      "Follow every request from admin review to completion",
      "Pay securely once the collected weight is verified",
      "See recycling results for what you handed over",
    ],
    emptyTitle: "No pickup activity yet",
    emptyDescription:
      "Your requests, upcoming collections and recent payments will appear here once the pickup and payment tools ship.",
  },
  operator: {
    title: "Your collection route starts here.",
    description:
      "See what admin has assigned to you, log collected weights and record recycling outcomes. This overview fills with live data as soon as requests are scheduled for you.",
    upcomingTitle: "Field tools on the way",
    upcoming: [
      "Review requests assigned to you by admin",
      "Log arrival, collected weight and proof of collection",
      "Record where each load was sent for recycling",
      "Review completed collections and recycling history",
    ],
    emptyTitle: "No assignments yet",
    emptyDescription:
      "Requests scheduled to you by admin will appear here once collection assignments ship.",
  },
  admin: {
    title: "City operations at a glance.",
    description:
      "Review pickup requests, manage categories and service areas, and keep operators and recycling centres in order. This overview fills with live data as soon as city operations ship.",
    upcomingTitle: "Operations tools on the way",
    upcoming: [
      "Review, approve, reject and schedule pickup requests",
      "Create categories with pricing and photos",
      "Create operator accounts and assign collections",
      "Maintain service areas and recycling centres",
    ],
    emptyTitle: "No operations activity yet",
    emptyDescription:
      "Request queues, operator assignments and city-wide recycling metrics will appear here once the admin tools ship.",
  },
};

/**
 * Honest role overview for the shell phase: real identity from `/api/me`, a
 * clear list of what is coming next and an empty state — never sample KPIs.
 * Sections 24–27 replace this with live KPI and chart dashboards.
 */
export function DashboardOverview({ role }: { role: UserRole }) {
  const { user } = useAuth();

  if (!user) return null;

  const config = getRoleNavConfig(role);
  const accent = ACCENT_STYLES[config.accent];
  const copy = ROLE_OVERVIEW[role];

  return (
    <div data-slot="dashboard-overview" className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", accent.railMarker)}
            />
            {config.workspaceLabel}
          </span>
        }
        title={copy.title}
        description={copy.description}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <CardTitle className="font-display text-xl font-semibold tracking-[-0.025em]">
                  {user.name}
                </CardTitle>
                <CardDescription>
                  Signed in with the {ROLE_LABELS[role].toLowerCase()} role.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  tone="success"
                  icon={<CircleCheckIcon aria-hidden="true" />}
                >
                  Session active
                </StatusBadge>
                <Button
                  variant="outline"
                  size="sm"
                  render={<Link href={ROLE_PROFILE_PATHS[role]} />}
                >
                  <UserRoundIcon aria-hidden="true" />
                  Edit profile
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <UserRoundIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Full name</dt>
                  <dd className="text-sm font-medium break-words text-foreground">
                    {user.name}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <MailIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="text-sm font-medium break-all text-foreground">
                    {user.email}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <PhoneIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Mobile number</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {user.phone ?? "Not added yet"}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <ShieldCheckIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Account standing</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {ROLE_LABELS[role]}
                    {role === "customer"
                      ? user.onboardingComplete
                        ? " · profile complete"
                        : " · profile incomplete"
                      : ""}
                  </dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl font-semibold tracking-[-0.025em]">
              {copy.upcomingTitle}
            </CardTitle>
            <CardDescription>
              Built next on this workspace — only live tools appear in the menu.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2.5">
              {copy.upcoming.map((item, index) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <span
                    className={cn(
                      "metric mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                      accent.chip,
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="leading-relaxed text-foreground/90">{item}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      <EmptyState
        icon={<InboxIcon aria-hidden="true" />}
        title={copy.emptyTitle}
        description={copy.emptyDescription}
      />
    </div>
  );
}
