import type { PublicSocialId } from "@/lib/public-config";

/** Small monochrome social glyphs (X uses the current post-2023 logo). */
export function SocialIcon({
  id,
  className,
}: {
  id: PublicSocialId;
  className?: string;
}) {
  if (id === "x") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
      </svg>
    );
  }

  if (id === "facebook") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        <path d="M13.5 21v-7.6h2.56l.38-2.97H13.5V8.54c0-.86.24-1.45 1.48-1.45h1.58V4.43a21 21 0 0 0-2.3-.12c-2.27 0-3.82 1.39-3.82 3.94v2.18H7.87v2.97h2.57V21h3.06Z" />
      </svg>
    );
  }

  if (id === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
        <circle cx="12" cy="12" r="4.1" />
        <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M6.94 8.98H4.2V19.5h2.74V8.98ZM5.57 7.75a1.59 1.59 0 1 0 0-3.18 1.59 1.59 0 0 0 0 3.18ZM19.8 19.5h-2.74v-5.42c0-1.37-.5-2.3-1.71-2.3-.93 0-1.48.63-1.73 1.23-.09.22-.11.52-.11.82v5.67H10.7s.04-9.2 0-10.52h2.74v1.49c.36-.56 1.02-1.36 2.48-1.36 1.81 0 3.17 1.18 3.17 3.73v6.66Z" />
    </svg>
  );
}
