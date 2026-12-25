import type { MeUser, UserRole } from "@/lib/auth-types";

export const ROLE_LANDING_PATHS: Record<UserRole, string> = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
};

export function getRoleLandingPath(role: UserRole): string {
  return ROLE_LANDING_PATHS[role];
}

/** Routes that should never be used as a post-login `next` target. */
const AUTH_ONLY_PATHS = [
  "/login",
  "/register",
  "/complete-profile",
  "/change-password",
  "/unauthorized",
  "/access-denied",
  "/auth",
] as const;

const PARSE_ORIGIN = "https://binsmart.invalid";
const MAX_NEXT_LENGTH = 2048;

function isWithinPath(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

function isAuthOnlyPath(pathname: string): boolean {
  return AUTH_ONLY_PATHS.some((base) => isWithinPath(pathname, base));
}

/**
 * Accepts only same-origin, absolute-path targets. Rejects external URLs,
 * protocol-relative `//host`, backslash tricks, control characters and
 * API/auth routes so `next` can never bounce a user back into a loop or
 * off-site. Repeatedly decodes to catch double-encoded smuggling.
 */
export function getSafeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (value.length === 0 || value.length > MAX_NEXT_LENGTH) return null;

  // Reject encoded slashes/backslashes/control chars: they only exist to
  // smuggle `//host` or path confusion past a single decode layer.
  if (/%2f|%5c|%00|%0[ad]|%09/i.test(value)) return null;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\u0000-\u001f\u007f\\]/.test(value)
  ) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(value, PARSE_ORIGIN);
  } catch {
    return null;
  }
  if (parsed.origin !== PARSE_ORIGIN) return null;
  if (parsed.pathname === "/api" || parsed.pathname.startsWith("/api/")) {
    return null;
  }
  if (isAuthOnlyPath(parsed.pathname)) return null;

  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

/**
 * Role required to open a top-level app area. Shared authenticated routes
 * (for example `/notifications`) return null and are allowed for every role.
 */
export function getRequiredRoleForPath(pathname: string): UserRole | null {
  if (isWithinPath(pathname, "/dashboard")) return "customer";
  if (isWithinPath(pathname, "/operator")) return "operator";
  if (isWithinPath(pathname, "/admin")) return "admin";
  return null;
}

export function isPathAllowedForRole(pathname: string, role: UserRole): boolean {
  const required = getRequiredRoleForPath(pathname);
  return required === null || required === role;
}

/**
 * Single source of truth for where an authenticated user goes:
 * 1. forced temporary-password change first,
 * 2. customer phone onboarding next,
 * 3. role-compatible safe `next`,
 * 4. role landing page.
 */
export function resolvePostAuthDestination(
  user: Pick<MeUser, "role" | "mustChangePassword" | "onboardingComplete">,
  rawNext?: string | null,
): string {
  if (user.mustChangePassword) {
    return withNextParam("/change-password", rawNext);
  }
  if (user.role === "customer" && !user.onboardingComplete) {
    return withNextParam("/complete-profile", rawNext);
  }

  const next = getSafeNextPath(rawNext);
  if (next) {
    const parsed = new URL(next, PARSE_ORIGIN);
    if (isPathAllowedForRole(parsed.pathname, user.role)) return next;
  }

  return getRoleLandingPath(user.role);
}

/** Builds `/{page}?next=...` while preserving only a safe internal target. */
export function withNextParam(path: string, rawNext?: string | null): string {
  const next = getSafeNextPath(rawNext);
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

/** Login URL with the current location preserved when it's a safe target. */
export function buildLoginUrl(
  currentPath?: string | null,
  errorCode?: string | null,
): string {
  const params = new URLSearchParams();
  const next = getSafeNextPath(currentPath ?? null);
  if (next) params.set("next", next);
  if (errorCode) params.set("error", errorCode);
  const query = params.toString();
  return query ? `/login?${query}` : "/login";
}
