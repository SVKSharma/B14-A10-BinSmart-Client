import type { LucideIcon } from "lucide-react";
import {
  BellIcon,
  ClipboardListIcon,
  FactoryIcon,
  LayoutDashboardIcon,
  MapPinIcon,
  PlusCircleIcon,
  RecycleIcon,
  SparklesIcon,
  TagsIcon,
  UserRoundIcon,
  UsersRoundIcon,
  WalletIcon,
} from "lucide-react";
import type { UserRole } from "@/lib/auth-types";

export interface NavItem {
  /** Route path. */
  href: string;
  label: string;
  /** Short helper shown in breadcrumbs or menu descriptions. */
  description: string;
  icon: LucideIcon;
  /**
   * Only live destinations are rendered in navigation. Planned routes are
   * kept here with `live: false` so each feature section flips one flag and
   * inherits correct active-state matching and breadcrumbs.
   */
  live: boolean;
  /** Extra pathname prefix that should mark this item active (for nested detail/edit routes). */
  activeMatch?: string[];
  /** Match the root path exactly (for the dashboard overview). */
  exact?: boolean;
}

export interface RoleNavConfig {
  role: UserRole;
  workspaceLabel: string;
  accent: "signal" | "clay" | "sky";
  /** Primary section links, grouped in the sidebar. */
  items: NavItem[];
}

const CUSTOMER_NAV: RoleNavConfig = {
  role: "customer",
  workspaceLabel: "Customer workspace",
  accent: "signal",
  items: [
    {
      href: "/dashboard",
      label: "Overview",
      description: "Your pickup desk, activity and quick actions",
      icon: LayoutDashboardIcon,
      live: true,
      exact: true,
    },
    {
      href: "/dashboard/request-pickup",
      label: "Request pickup",
      description: "Schedule a waste collection",
      icon: PlusCircleIcon,
      live: true,
      activeMatch: ["/dashboard/request-pickup"],
    },
    {
      href: "/dashboard/requests",
      label: "My requests",
      description: "Track every collection request",
      icon: ClipboardListIcon,
      live: true,
      activeMatch: ["/dashboard/requests"],
    },
    {
      href: "/dashboard/payments",
      label: "Payments",
      description: "Pay for approved collections and review history",
      icon: WalletIcon,
      live: true,
      activeMatch: ["/dashboard/payments"],
    },
    {
      href: "/dashboard/assistant",
      label: "Recycling assistant",
      description: "Ask how to sort and recycle waste",
      icon: SparklesIcon,
      live: true,
      activeMatch: ["/dashboard/assistant"],
    },
    {
      href: "/dashboard/profile",
      label: "Profile",
      description: "Your account details",
      icon: UserRoundIcon,
      live: true,
    },
  ],
};

const OPERATOR_NAV: RoleNavConfig = {
  role: "operator",
  workspaceLabel: "Operator workspace",
  accent: "clay",
  items: [
    {
      href: "/operator/dashboard",
      label: "Overview",
      description: "Your route at a glance",
      icon: LayoutDashboardIcon,
      live: true,
      exact: true,
    },
    {
      href: "/operator/requests",
      label: "Assigned requests",
      description: "Requests assigned to you by admin",
      icon: ClipboardListIcon,
      live: true,
      activeMatch: ["/operator/requests"],
    },
    {
      href: "/operator/recycling",
      label: "Recycling",
      description: "Record recycling outcomes for collected items",
      icon: RecycleIcon,
      live: true,
      activeMatch: ["/operator/recycling"],
    },
    {
      href: "/operator/profile",
      label: "Profile",
      description: "Your account details",
      icon: UserRoundIcon,
      live: true,
    },
  ],
};

const ADMIN_NAV: RoleNavConfig = {
  role: "admin",
  workspaceLabel: "Admin workspace",
  accent: "sky",
  items: [
    {
      href: "/admin/dashboard",
      label: "Overview",
      description: "City operations at a glance",
      icon: LayoutDashboardIcon,
      live: true,
      exact: true,
    },
    {
      href: "/admin/requests",
      label: "Requests",
      description: "Review, approve, assign and close requests",
      icon: ClipboardListIcon,
      live: true,
      activeMatch: ["/admin/requests"],
    },
    {
      href: "/admin/categories",
      label: "Categories",
      description: "Waste categories, pricing and images",
      icon: TagsIcon,
      live: true,
      activeMatch: ["/admin/categories"],
    },
    {
      href: "/admin/operators",
      label: "Operators",
      description: "Operator accounts and assignments",
      icon: UsersRoundIcon,
      live: true,
      activeMatch: ["/admin/operators"],
    },
    {
      href: "/admin/areas",
      label: "Service areas",
      description: "Pickup zones across Dhaka",
      icon: MapPinIcon,
      live: true,
      activeMatch: ["/admin/areas"],
    },
    {
      href: "/admin/recycling-centers",
      label: "Recycling centres",
      description: "Partner sorting and recycling facilities",
      icon: FactoryIcon,
      live: true,
      activeMatch: ["/admin/recycling-centers"],
    },
    {
      href: "/admin/profile",
      label: "Profile",
      description: "Your account details",
      icon: UserRoundIcon,
      live: true,
    },
  ],
};

/** Shared across all roles: the notifications inbox shipped in Section 8. */
const SHARED_NAV: NavItem[] = [
  {
    href: "/notifications",
    label: "Notifications",
    description: "Updates about your requests and payments",
    icon: BellIcon,
    live: true,
  },
];

/** Each role's self-profile route; live from Section 7 for every account. */
export const ROLE_PROFILE_PATHS: Record<UserRole, string> = {
  customer: "/dashboard/profile",
  operator: "/operator/profile",
  admin: "/admin/profile",
};

export function getRoleNavConfig(role: UserRole): RoleNavConfig {
  if (role === "operator") return OPERATOR_NAV;
  if (role === "admin") return ADMIN_NAV;
  return CUSTOMER_NAV;
}

export function getLiveNavItems(role: UserRole): NavItem[] {
  return [...getRoleNavConfig(role).items, ...SHARED_NAV].filter((item) => item.live);
}

/** Finds the nav item matching a pathname, preferring the longest prefix. */
export function findActiveNavItem(role: UserRole, pathname: string): NavItem | null {
  const items = getLiveNavItems(role);
  let best: { item: NavItem; length: number } | null = null;

  for (const item of items) {
    const candidates = [item.href, ...(item.activeMatch ?? [])];
    for (const candidate of candidates) {
      const matches = item.exact
        ? pathname === candidate
        : pathname === candidate || pathname.startsWith(`${candidate}/`);
      if (!matches) continue;
      if (!best || candidate.length > best.length) {
        best = { item, length: candidate.length };
      }
    }
  }

  return best?.item ?? null;
}

export interface Breadcrumb {
  label: string;
  href?: string;
}

export function buildBreadcrumbs(role: UserRole, pathname: string): Breadcrumb[] {
  const config = getRoleNavConfig(role);
  const rootHref = config.items[0]?.href ?? "/";
  const crumbs: Breadcrumb[] = [{ label: config.workspaceLabel, href: rootHref }];

  const active = findActiveNavItem(role, pathname);
  if (active) {
    crumbs.push({
      label: active.label,
      href: pathname === active.href ? undefined : active.href,
    });

    // Nested detail routes (e.g. /dashboard/requests/64f…) get a readable tail.
    if (pathname.startsWith(`${active.href}/`)) {
      const segments = pathname
        .slice(active.href.length + 1)
        .split("/")
        .filter(Boolean);
      const tail = segments[segments.length - 1];
      if (tail) crumbs.push({ label: formatSegmentTitle(tail) });
    }
  } else if (pathname.startsWith(`${rootHref}/`)) {
    const segments = pathname
      .slice(rootHref.length + 1)
      .split("/")
      .filter(Boolean);
    const tail = segments[segments.length - 1];
    if (tail) crumbs.push({ label: formatSegmentTitle(tail) });
  }

  return crumbs;
}

function formatSegmentTitle(segment: string): string {
  if (/^[0-9a-f]{24}$/i.test(segment)) return "Details";
  return segment
    .split("-")
    .filter(Boolean)
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

export type RoleAccent = RoleNavConfig["accent"];

/**
 * Accent classes are intentionally spelled out so Tailwind can see them.
 * Accents are used for fills/rings/markers — never as small text on light.
 */
export const ACCENT_STYLES: Record<
  RoleAccent,
  {
    activeNav: string;
    activeIcon: string;
    avatarRing: string;
    chip: string;
    headerWash: string;
    eyebrow: string;
    railMarker: string;
  }
> = {
  // Role accents intentionally share the brand's forest/lime palette so every
  // workspace chrome, badge and rail marker stays inside one color system.
  signal: {
    activeNav:
      "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary",
    activeIcon: "text-sidebar-primary-foreground",
    avatarRing: "ring-primary/70",
    chip: "bg-primary/15 text-primary ring-1 ring-primary/25",
    headerWash: "from-primary/40",
    eyebrow: "bg-primary/15 text-primary ring-1 ring-primary/25",
    railMarker: "bg-primary",
  },
  clay: {
    activeNav:
      "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary",
    activeIcon: "text-sidebar-primary-foreground",
    avatarRing: "ring-primary/70",
    chip: "bg-primary/15 text-primary ring-1 ring-primary/25",
    headerWash: "from-primary/40",
    eyebrow: "bg-primary/15 text-primary ring-1 ring-primary/25",
    railMarker: "bg-primary",
  },
  sky: {
    activeNav:
      "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary",
    activeIcon: "text-sidebar-primary-foreground",
    avatarRing: "ring-primary/70",
    chip: "bg-primary/15 text-primary ring-1 ring-primary/25",
    headerWash: "from-primary/40",
    eyebrow: "bg-primary/15 text-primary ring-1 ring-primary/25",
    railMarker: "bg-primary",
  },
};
