"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  BellIcon,
  ChevronDownIcon,
  HomeIcon,
  LayoutDashboardIcon,
  LeafIcon,
  LogInIcon,
  LogOutIcon,
  MenuIcon,
  RecycleIcon,
  ShieldCheckIcon,
  TagsIcon,
  UserPlusIcon,
  UserRoundIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { getRoleLandingPath } from "@/lib/auth-routes";
import { ROLE_LABELS, type MeUser, type UserRole } from "@/lib/auth-types";
import { ACCENT_STYLES, ROLE_PROFILE_PATHS } from "@/lib/dashboard-nav";
import { getInitials } from "@/lib/format";
import {
  PUBLIC_NAV_LINKS,
  isPublicNavActive,
  type PublicNavLink,
} from "@/lib/public-config";
import { BrandLogo, BrandMark } from "@/components/brand/brand-logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

const NAV_ICONS = {
  "/": HomeIcon,
  "/about": LeafIcon,
  "/services": RecycleIcon,
  "/waste-categories": TagsIcon,
} as const;

/** Avatar fallback that accepts uploaded photos and OAuth provider images. */
function PublicAvatar({
  user,
  role,
  className,
}: {
  user: MeUser;
  role: UserRole;
  className?: string;
}) {
  const accent = ACCENT_STYLES[
    role === "admin" ? "sky" : role === "operator" ? "clay" : "signal"
  ];

  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-foreground ring-2 ring-offset-2 ring-offset-background",
        accent.avatarRing,
        className,
      )}
    >
      {user.image ? (
        // Profile photos may come from ImgBB or an OAuth host, so they bypass
        // the Next Image allow-list and render directly.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt=""
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getInitials(user.name)}</span>
      )}
    </span>
  );
}

function DesktopNavLink({ link }: { link: PublicNavLink }) {
  const pathname = usePathname();
  const active = isPublicNavActive(pathname, link);

  return (
    <Link
      href={link.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-semibold tracking-[-0.01em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-primary"
        />
      ) : null}
      {link.label}
    </Link>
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
  const accent = ACCENT_STYLES[
    role === "admin" ? "sky" : role === "operator" ? "clay" : "signal"
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="public-profile-trigger"
        aria-label={`Account menu for ${user.name}`}
        className={cn(
          buttonVariants({ variant: "outline", size: "default" }),
          "gap-2 rounded-full pr-3 pl-1.5",
        )}
      >
        <PublicAvatar
          user={user}
          role={role}
          className="size-8 ring-0 ring-offset-0"
        />
        <span className="hidden max-w-28 truncate text-sm font-semibold tracking-[-0.01em] xl:inline">
          {user.name}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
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
          {signingOut ? "Logging out…" : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Public site header: brand, primary public links, theme toggle and
 * role-aware auth controls. Logged-out visitors see Login/Register; signed-in
 * accounts see a Dashboard link to their role landing, the notification bell
 * and an account menu with Profile + Logout. Below `lg` the links and account
 * actions move into an off-canvas sheet.
 */
export function PublicHeader() {
  const pathname = usePathname();
  const { status, user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const authenticated = status === "authenticated" && user !== null;
  const authLoading = status === "loading";

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setMobileOpen(false);
    try {
      await signOut();
      toast.success("You've been logged out.");
    } catch (caught) {
      toast.error(
        getApiErrorMessage(caught, "We couldn't log you out. Please try again."),
      );
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
      <header
        data-slot="public-header"
        data-scrolled={scrolled ? "true" : "false"}
        className="sticky top-0 z-40 h-16 sm:h-[4.5rem]"
      >
        <div
          className={cn(
            "mx-auto flex w-full items-center gap-3 px-5 transition-[max-width,margin,height,background-color,border-color,border-radius,box-shadow,backdrop-filter] duration-300 ease-out sm:gap-4 sm:px-8 motion-reduce:transition-none",
            scrolled
              ? "mt-2 h-14 max-w-6xl rounded-full border border-border/80 bg-background/88 shadow-[0_18px_45px_-28px_rgba(16,35,27,0.55)] backdrop-blur-xl sm:h-16"
              : "h-full max-w-7xl rounded-none border-b border-border/80 bg-background",
          )}
        >
          <Link
            href="/"
            aria-label="Bin Smart home"
            className="inline-flex shrink-0 items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <BrandLogo markClassName="size-9 sm:size-10" />
          </Link>

          <nav
            aria-label="Public navigation"
            className="ml-3 hidden items-center gap-0.5 lg:flex xl:ml-7 xl:gap-1"
          >
            {PUBLIC_NAV_LINKS.map((link) => (
              <DesktopNavLink key={link.href} link={link} />
            ))}
          </nav>

            <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">
            <ThemeToggle />

            {authLoading ? (
              <div
                role="status"
                aria-label="Checking your session"
                className="flex items-center gap-2"
              >
                <Skeleton className="h-11 w-20 rounded-full" />
                <Skeleton className="h-11 w-24 rounded-full" />
              </div>
            ) : authenticated && user ? (
              <>
                <Link
                  href={getRoleLandingPath(user.role)}
                  data-slot="public-dashboard-link"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "default" }),
                    "px-4 font-semibold",
                  )}
                >
                  <LayoutDashboardIcon aria-hidden="true" />
                  Dashboard
                </Link>
                <NotificationBell role={user.role} />
                <ProfileMenu
                  user={user}
                  role={user.role}
                  signingOut={signingOut}
                  onSignOut={() => void handleSignOut()}
                />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "default" }),
                    "px-4 font-semibold",
                  )}
                >
                  <LogInIcon aria-hidden="true" />
                  Login
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ size: "default" }),
                    "px-4 font-semibold",
                  )}
                >
                  <UserPlusIcon aria-hidden="true" />
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:hidden">
            <ThemeToggle className="size-10 sm:size-11" />
            <Dialog.Trigger
              data-slot="public-mobile-menu-trigger"
              aria-label="Open navigation menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "size-10 sm:size-11",
              )}
            >
              <MenuIcon aria-hidden="true" />
            </Dialog.Trigger>
          </div>
        </div>
      </header>

      <Dialog.Portal>
        <Dialog.Backdrop
          data-slot="public-mobile-backdrop"
          className="fixed inset-0 z-40 bg-[#07130F]/55 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none"
        />
        <Dialog.Popup
          data-slot="public-mobile-sheet"
          className="fixed inset-y-0 right-0 z-50 flex w-[min(88vw,348px)] flex-col border-l border-border bg-background text-foreground shadow-2xl outline-none duration-300 data-open:animate-in data-open:slide-in-from-right-full data-closed:animate-out data-closed:slide-out-to-right-full motion-reduce:animate-none"
        >
          <Dialog.Title className="sr-only">Public site navigation</Dialog.Title>
          <Dialog.Description className="sr-only">
            Browse public pages, switch theme or manage your Bin Smart account.
          </Dialog.Description>

          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border/80 px-4 sm:h-[4.5rem] sm:px-5">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              aria-label="Bin Smart home"
              className="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="inline-flex items-center gap-2.5">
                <BrandMark className="size-9" />
                <span className="font-display text-[1.25rem] leading-none font-bold tracking-[-0.04em]">
                  Bin <span className="text-primary">Smart</span>
                </span>
              </span>
            </Link>
            <Dialog.Close
              aria-label="Close navigation menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon-sm" }),
                "rounded-full",
              )}
            >
              <XIcon aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-5">
            <nav
              aria-label="Public navigation"
              className="flex flex-col gap-1"
            >
              {PUBLIC_NAV_LINKS.map((link) => {
                const active = isPublicNavActive(pathname, link);
                const Icon =
                  NAV_ICONS[link.href as keyof typeof NAV_ICONS] ?? HomeIcon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-12 items-center gap-3 rounded-2xl px-4 text-base font-semibold tracking-[-0.01em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      active
                        ? "bg-accent text-accent-foreground"
                        : "text-foreground hover:bg-muted",
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "size-5 shrink-0",
                        active ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                    {link.label}
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="ml-auto size-2 rounded-full bg-primary"
                      />
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-border/80 pt-5">
              {authLoading ? (
                <div
                  role="status"
                  aria-label="Checking your session"
                  className="space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                  <Skeleton className="h-11 w-full rounded-full" />
                  <Skeleton className="h-11 w-full rounded-full" />
                </div>
              ) : authenticated && user ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl bg-muted/70 p-3">
                    <PublicAvatar user={user} role={user.role} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "metric ml-auto shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase",
                        ACCENT_STYLES[
                          user.role === "admin"
                            ? "sky"
                            : user.role === "operator"
                              ? "clay"
                              : "signal"
                        ].chip,
                      )}
                    >
                      {ROLE_LABELS[user.role]}
                    </span>
                  </div>
                  <div className="grid gap-2">
                    <Link
                      href={getRoleLandingPath(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ size: "default" }),
                        "w-full justify-between font-semibold",
                      )}
                    >
                      Dashboard
                      <LayoutDashboardIcon aria-hidden="true" />
                    </Link>
                    <Link
                      href={ROLE_PROFILE_PATHS[user.role]}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "default" }),
                        "w-full justify-between font-semibold",
                      )}
                    >
                      Profile
                      <UserRoundIcon aria-hidden="true" />
                    </Link>
                    <Link
                      href="/notifications"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "default" }),
                        "w-full justify-between font-semibold",
                      )}
                    >
                      Notifications
                      <BellIcon aria-hidden="true" />
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full font-semibold"
                      loading={signingOut}
                      onClick={() => void handleSignOut()}
                    >
                      {!signingOut ? <LogOutIcon aria-hidden="true" /> : null}
                      Logout
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      buttonVariants({ size: "default" }),
                      "w-full font-semibold",
                    )}
                  >
                    <LogInIcon aria-hidden="true" />
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "default" }),
                      "w-full font-semibold",
                    )}
                  >
                    <UserPlusIcon aria-hidden="true" />
                    Register
                  </Link>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Public pages stay open to everyone. Sign in when you&apos;re
                    ready to request a pickup.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
