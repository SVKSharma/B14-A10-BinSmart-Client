/**
 * Public website navigation and contact configuration.
 *
 * Contact details and social destinations are clearly marked placeholders so
 * no real phone number, inbox or account is fabricated before launch. Replace
 * them with the official operations contacts when they exist.
 */
export const PUBLIC_CONTACT = {
  email: "hello@binsmart.example",
  phone: "+880 1XXX-XXXXXX",
  location: "Dhaka, Bangladesh",
} as const;

export interface PublicNavLink {
  label: string;
  href: string;
  /** Only mark active on an exact pathname match (used for Home). */
  exact?: boolean;
}

export const PUBLIC_NAV_LINKS: readonly PublicNavLink[] = [
  { label: "Home", href: "/", exact: true },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
] as const;

export const PUBLIC_QUICK_LINKS: readonly PublicNavLink[] = [
  { label: "Home", href: "/", exact: true },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Waste Categories", href: "/waste-categories" },
] as const;

export const PUBLIC_LEGAL_LINKS: readonly PublicNavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
] as const;

export type PublicSocialId = "x" | "facebook" | "instagram" | "linkedin";

export interface PublicSocialLink {
  id: PublicSocialId;
  label: string;
  /** Placeholder platform home until official accounts exist. */
  href: string;
}

export const PUBLIC_SOCIALS: readonly PublicSocialLink[] = [
  { id: "x", label: "X", href: "https://x.com/" },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/" },
] as const;

/** Route to the public category directory, optionally focused on one slug. */
export function getCategoryHref(slug?: string): string {
  return slug
    ? `/waste-categories?category=${encodeURIComponent(slug)}`
    : "/waste-categories";
}

/** True when a public nav link should show its active state. */
export function isPublicNavActive(
  pathname: string,
  link: Pick<PublicNavLink, "href" | "exact">,
): boolean {
  if (link.exact || link.href === "/") return pathname === link.href;
  return pathname === link.href || pathname.startsWith(`${link.href}/`);
}
