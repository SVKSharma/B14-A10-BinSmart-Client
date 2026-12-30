export const USER_ROLES = ["customer", "operator", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  operator: "Operator",
  admin: "Admin",
};

/**
 * Authoritative identity payload from `GET /api/me`. The server re-reads the
 * database on every request, so role/onboarding flags here are never cached
 * from the session token.
 */
export interface MeUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  onboardingComplete: boolean;
  mustChangePassword: boolean;
  /** False for Google-only accounts, which have no Bin Smart password. */
  hasPassword: boolean;
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value);
}
