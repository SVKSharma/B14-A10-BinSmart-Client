import type { ReactNode } from "react";
import { PublicFooter } from "@/components/public/public-footer";
import { PublicHeader } from "@/components/public/public-header";

/**
 * Public sections fetch the live catalog during the request (8s timeout, one
 * retry), so allow enough execution time for a cold API to recover instead of
 * having the platform terminate the stream mid-section.
 */
export const maxDuration = 30;

/**
 * Shared shell for public pages: skip link, role-aware sticky header and the
 * ink footer (with active category links streamed at request time). Public
 * pages sit inside route group `(public)`; auth and dashboard areas keep their
 * own chrome.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="public-site"
      className="flex min-h-dvh flex-col bg-background text-foreground"
    >
      <a
        href="#public-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
      >
        Skip to main content
      </a>
      <PublicHeader />
      <main id="public-main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
