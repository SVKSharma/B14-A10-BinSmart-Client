"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  LogOutIcon,
  MenuIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import {
  ROLE_LABELS,
  type MeUser,
  type UserRole,
} from "@/lib/auth-types";
import {
  ACCENT_STYLES,
  buildBreadcrumbs,
  findActiveNavItem,
  getLiveNavItems,
  getRoleNavConfig,
  ROLE_PROFILE_PATHS,
} from "@/lib/dashboard-nav";
import { getInitials } from "@/lib/format";
import { BrandMark } from "@/components/brand/brand-logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type SidebarMode = "responsive" | "mobile";

/** Initials fallback for the avatar; image may come from any OAuth or upload host. */
function UserAvatar({
  user,
  role,
  className,
  imageClassName,
}: {
  user: MeUser;
  role: UserRole;
  className?: string;
  imageClassName?: string;
}) {
  const config = getRoleNavConfig(role);
  const accent = ACCENT_STYLES[config.accent];

  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-foreground ring-2 ring-offset-2 ring-offset-sidebar",
        accent.avatarRing,
        className,
      )}
    >
      {user.image ? (
        // Profile images can be uploaded photos or an OAuth provider avatar, so
        // they bypass the Next Image allow-list and render directly.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt=""
          referrerPolicy="no-referrer"
          className={cn("size-full object-cover", imageClassName)}
        />
      ) : (
        <span aria-hidden="true">{getInitials(user.name)}</span>
      )}
    </span>
  );
}

function SidebarBody({
  role,
  mode,
  onNavigate,
}: {
  role: UserRole;
  mode: SidebarMode;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const config = getRoleNavConfig(role);
  const accent = ACCENT_STYLES[config.accent];
  const items = getLiveNavItems(role);
  const activeItem = findActiveNavItem(role, pathname);
  const landing = config.items[0]?.href ?? "/";
  const responsive = mode === "responsive";

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-sidebar">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_75%_at_10%_0%,color-mix(in_srgb,var(--sidebar-primary)_16%,transparent),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="sidebar-field pointer-events-none absolute inset-0 opacity-70"
      />

      <div
        className={cn(
          "relative flex h-[4.25rem] shrink-0 items-center border-b border-sidebar-border/70 px-4",
          responsive && "md:justify-center md:px-2 lg:justify-start lg:px-5",
        )}
      >
        <Link
          href={landing}
          onClick={onNavigate}
          aria-label={`Bin Smart — ${config.workspaceLabel} overview`}
          className="inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar"
        >
          <BrandMark className="size-9 sm:size-10" />
          <span
            className={cn(
              "flex min-w-0 flex-col",
              responsive && "md:hidden lg:flex",
            )}
          >
            <span className="font-display text-[1.2rem] leading-none font-semibold tracking-[-0.035em] text-sidebar-foreground">
              Bin <span className="text-sidebar-primary">Smart</span>
            </span>
            <span className="metric mt-1 block text-[9px] leading-none font-medium tracking-[0.2em] text-sidebar-foreground/40 uppercase">
              {ROLE_LABELS[role]} workspace
            </span>
          </span>
        </Link>
      </div>

      <div
        className={cn(
          "relative px-3.5 pt-5",
          responsive && "md:hidden lg:block",
        )}
      >
        <div className="rounded-2xl border border-sidebar-border/80 bg-sidebar-accent/45 p-3.5">
          <div className="flex items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary/15 text-sidebar-primary ring-1 ring-sidebar-primary/25">
              <ShieldCheckIcon aria-hidden="true" className="size-3.5" />
            </span>
            <span className="metric text-[10px] font-semibold tracking-[0.14em] text-sidebar-primary uppercase">
              {ROLE_LABELS[role]} workspace
            </span>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-sidebar-foreground/60">
            {config.items[0]?.description}
          </p>
        </div>
      </div>

      <nav
        aria-label={`${ROLE_LABELS[role]} workspace navigation`}
        className={cn(
          "relative flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-5",
          mode === "mobile" ? "px-4" : "lg:px-4",
        )}
      >
        <span
          className={cn(
            "metric px-3 pb-2 text-[10px] font-medium tracking-[0.18em] text-sidebar-foreground/40 uppercase",
            responsive && "md:sr-only lg:not-sr-only",
          )}
        >
          Menu
        </span>
        {items.map((item) => {
          const isActive = activeItem?.href === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              title={responsive ? item.label : undefined}
              className={cn(
                "group/nav relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-[background-color,color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar motion-reduce:transition-none",
                responsive &&
                  "md:justify-center md:px-0 lg:justify-start lg:px-3",
                isActive
                  ? cn(accent.activeNav, "shadow-[0_14px_30px_-18px_var(--sidebar-primary)]")
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  "size-[1.15rem] shrink-0 transition-colors motion-reduce:transition-none",
                  isActive
                    ? accent.activeIcon
                    : "text-sidebar-foreground/45 group-hover/nav:text-sidebar-foreground/80",
                )}
              />
              <span className={cn("truncate", responsive && "md:sr-only lg:not-sr-only")}>
                {item.label}
              </span>
              {isActive ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "ml-auto size-1.5 shrink-0 rounded-full bg-current opacity-70",
                    responsive && "md:absolute md:top-2 md:right-2 md:size-1 md:ml-0 lg:static lg:ml-auto lg:size-1.5",
                  )}
                />
              ) : null}
            </Link>
          );
        })}
      </nav>

      {user ? (
        <div className="relative shrink-0 border-t border-sidebar-border/70 p-3 lg:p-4">
          <div
            className={cn(
              "rounded-2xl border border-sidebar-border/70 bg-sidebar-accent/40 p-2.5",
              responsive && "md:hidden lg:block",
            )}
          >
            <div className="flex items-center gap-3">
              <UserAvatar
                user={user}
                role={role}
                className="ring-2 ring-sidebar-primary/50 ring-offset-2 ring-offset-sidebar"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-sidebar-foreground">
                  {user.name}
                </p>
                <p className="truncate text-xs text-sidebar-foreground/50">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
          <div
            className={cn(
              "flex justify-center py-1",
              responsive ? "md:flex lg:hidden" : "hidden",
            )}
          >
            <UserAvatar
              user={user}
              role={role}
              className="ring-offset-sidebar"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ProfileMenu({
  user,
  role,
  signingOut,
  onSignOut,
}: {
  user: MeUser;
  role: UserRole;
  signingOut: boolean;
  onSignOut: () => void;
}) {
  const config = getRoleNavConfig(role);
  const accent = ACCENT_STYLES[config.accent];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="profile-menu-trigger"
        aria-label={`Account menu for ${user.name}`}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-11 gap-2 rounded-full pr-2 pl-1.5 sm:pr-3",
        )}
      >
        <UserAvatar user={user} role={role} className="size-8 ring-0 ring-offset-0" />
        <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
          {user.name}
        </span>
        <ChevronDownIcon aria-hidden="true" className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1.5">
            <span className="block truncate text-sm font-semibold text-foreground">
              {user.name}
            </span>
            <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <div className="px-2 pt-1 pb-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase",
              accent.chip,
            )}
          >
            <ShieldCheckIcon aria-hidden="true" className="size-3.5" />
            {ROLE_LABELS[role]}
          </span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<Link href={ROLE_PROFILE_PATHS[role]} />}
          className="py-2 font-medium"
        >
          <UserRoundIcon aria-hidden="true" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          disabled={signingOut}
          onClick={onSignOut}
          className="py-2 font-medium"
        >
          <LogOutIcon aria-hidden="true" />
          {signingOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Role-aware dashboard frame: 264 px sidebar on large screens, icon rail on
 * tablets, off-canvas sheet on mobile, sticky topbar with breadcrumbs, theme
 * toggle and account menu. Nav links come from the live-only config so there
 * are never dead destinations while features are being built.
 */
export function DashboardShell({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  if (!user) return null;

  const config = getRoleNavConfig(role);
  const accent = ACCENT_STYLES[config.accent];
  const landing = config.items[0]?.href ?? "/";
  const crumbs = buildBreadcrumbs(role, pathname);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      toast.success("You've been signed out.");
      router.replace("/login");
      router.refresh();
    } catch (caught) {
      setSigningOut(false);
      toast.error(
        getApiErrorMessage(caught, "We couldn't sign you out. Please try again."),
      );
    }
  }

  return (
    <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
      <div data-slot="dashboard-shell" data-role={role} className="min-h-svh bg-background">
        <a
          href="#dashboard-main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
        >
          Skip to main content
        </a>

        {/* Desktop / tablet sidebar */}
        <aside
          data-slot="dashboard-sidebar"
          className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col border-r border-sidebar-border bg-sidebar md:flex lg:w-[264px]"
        >
          <SidebarBody role={role} mode="responsive" />
        </aside>

        <div className="flex min-h-svh flex-col md:pl-[76px] lg:pl-[264px]">
          <header
            data-slot="dashboard-topbar"
            className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border/70 bg-background/85 px-3 backdrop-blur-md sm:gap-3 sm:px-5 lg:px-8"
          >
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r via-transparent to-transparent",
                accent.headerWash,
              )}
            />

            <Dialog.Trigger
              data-slot="mobile-nav-trigger"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "shrink-0 md:hidden",
              )}
              aria-label="Open navigation menu"
            >
              <MenuIcon aria-hidden="true" />
            </Dialog.Trigger>

            <Link
              href={landing}
              aria-label={`Bin Smart — ${config.workspaceLabel} overview`}
              className="inline-flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:hidden"
            >
              <BrandMark className="size-8" />
              <span className="hidden font-display text-lg leading-none font-semibold tracking-[-0.035em] text-foreground sm:inline">
                Bin <span className="text-primary">Smart</span>
              </span>
            </Link>

            <nav aria-label="Breadcrumb" className="hidden min-w-0 md:block">
              <ol className="flex min-w-0 items-center gap-1.5 text-sm">
                {crumbs.map((crumb, index) => {
                  const isLast = index === crumbs.length - 1;
                  return (
                    <li
                      key={`${crumb.label}-${index}`}
                      className="flex min-w-0 items-center gap-1.5"
                    >
                      {index > 0 ? (
                        <ChevronRightIcon
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-muted-foreground"
                        />
                      ) : null}
                      {crumb.href && !isLast ? (
                        <Link
                          href={crumb.href}
                          className="truncate rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span
                          aria-current={isLast ? "page" : undefined}
                          className={cn(
                            "truncate",
                            isLast
                              ? "font-medium text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              <NotificationBell role={role} />
              <ThemeToggle />
              <ProfileMenu
                user={user}
                role={role}
                signingOut={signingOut}
                onSignOut={() => void handleSignOut()}
              />
            </div>
          </header>

          <main
            id="dashboard-main"
            tabIndex={-1}
            className="w-full flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8"
          >
            {children}
          </main>
        </div>

        {/* Mobile off-canvas navigation */}
        <Dialog.Portal>
          <Dialog.Backdrop
            data-slot="mobile-nav-backdrop"
            className="fixed inset-0 z-40 bg-[#07130F]/55 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none"
          />
          <Dialog.Popup
            data-slot="mobile-nav-sheet"
            className="fixed inset-y-0 left-0 z-50 flex w-[min(86vw,320px)] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl outline-none duration-300 data-open:animate-in data-open:slide-in-from-left-full data-closed:animate-out data-closed:slide-out-to-left-full motion-reduce:animate-none"
          >
            <Dialog.Title className="sr-only">
              {ROLE_LABELS[role]} workspace navigation
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              Jump to a page in your {ROLE_LABELS[role].toLowerCase()} workspace.
            </Dialog.Description>
            <Dialog.Close
              aria-label="Close navigation menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon-sm" }),
                "absolute top-3.5 right-3 z-10 rounded-full",
              )}
            >
              <XIcon aria-hidden="true" />
            </Dialog.Close>
            <SidebarBody
              role={role}
              mode="mobile"
              onNavigate={() => setMobileOpen(false)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      </div>
    </Dialog.Root>
  );
}
