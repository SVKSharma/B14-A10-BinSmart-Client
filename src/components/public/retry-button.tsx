"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Delays between automatic refresh attempts while a public section is in error. */
const AUTO_RETRY_DELAYS_MS = [1_500, 4_000, 9_000] as const;
/** Safety budget so a persistent outage never turns into a refresh loop. */
const AUTO_REFRESH_WINDOW_MS = 60_000;
const MAX_AUTO_REFRESHES_PER_WINDOW = 5;
const MIN_AUTO_REFRESH_GAP_MS = 1_000;

type AutoRefreshSlot = "reserved" | "busy" | "exhausted";

let autoRefreshTimestamps: number[] = [];

function reserveAutoRefreshSlot(): AutoRefreshSlot {
  const now = Date.now();
  autoRefreshTimestamps = autoRefreshTimestamps.filter(
    (timestamp) => now - timestamp < AUTO_REFRESH_WINDOW_MS,
  );
  if (autoRefreshTimestamps.length >= MAX_AUTO_REFRESHES_PER_WINDOW) {
    return "exhausted";
  }
  const last = autoRefreshTimestamps[autoRefreshTimestamps.length - 1];
  if (last !== undefined && now - last < MIN_AUTO_REFRESH_GAP_MS) {
    return "busy";
  }
  autoRefreshTimestamps.push(now);
  return "reserved";
}

/**
 * Re-runs the current server component render (keeping scroll position and
 * client state) and, while the error UI stays mounted, retries automatically
 * with backoff. Retries pause while the tab is hidden or offline and resume as
 * soon as it becomes visible/online again.
 */
function usePublicAutoRefresh(resetKey: number) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const pendingRef = useRef(pending);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  const refresh = useCallback(() => {
    startTransition(() => router.refresh());
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    let attempt = 0;
    let timer: number | undefined;

    const canRetryNow = () =>
      !document.hidden &&
      (typeof navigator === "undefined" || navigator.onLine !== false);

    const clearTimer = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
    };

    const wait = (ms: number, task: () => void) => {
      clearTimer();
      timer = window.setTimeout(() => {
        timer = undefined;
        if (!cancelled) task();
      }, ms);
    };

    const attemptRefresh = () => {
      if (cancelled) return;
      // Hidden tabs and offline browsers wait for the wake listeners below.
      if (!canRetryNow()) return;
      if (pendingRef.current) {
        wait(1_000, attemptRefresh);
        return;
      }
      if (attempt >= AUTO_RETRY_DELAYS_MS.length) return;
      const slot = reserveAutoRefreshSlot();
      if (slot === "exhausted") return;
      if (slot === "busy") {
        // Another section already triggered a page refresh moments ago; check
        // back after it settles without spending one of this section's tries.
        wait(1_500, attemptRefresh);
        return;
      }

      attempt += 1;
      refresh();
      if (attempt < AUTO_RETRY_DELAYS_MS.length) {
        wait(AUTO_RETRY_DELAYS_MS[attempt] ?? 4_000, attemptRefresh);
      }
    };

    const wake = () => {
      if (cancelled || !canRetryNow()) return;
      if (attempt >= AUTO_RETRY_DELAYS_MS.length) return;
      clearTimer();
      wait(0, attemptRefresh);
    };

    wait(AUTO_RETRY_DELAYS_MS[0] ?? 1_500, attemptRefresh);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);

    return () => {
      cancelled = true;
      clearTimer();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [pendingRef, refresh, resetKey]);

  return { pending, refresh };
}

/**
 * Re-runs the current server component render after a failed public catalog
 * fetch. Keeps the user on the page, auto-retries with backoff while the error
 * state remains mounted, and disables itself while refreshing.
 */
export function PublicRetryButton({ label = "Try again" }: { label?: string }) {
  const [resetKey, setResetKey] = useState(0);
  const { pending, refresh } = usePublicAutoRefresh(resetKey);

  function handleRetry() {
    setResetKey((key) => key + 1);
    refresh();
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      loading={pending}
      onClick={handleRetry}
    >
      {!pending ? <RotateCcwIcon aria-hidden="true" /> : null}
      {pending ? "Retrying…" : label}
    </Button>
  );
}

/**
 * Invisible companion for sections that fall back to a quiet placeholder when
 * their server fetch fails (marquee, coverage map, partner strip, footer).
 * Gives those sections the same automatic recovery as PublicRetryButton.
 */
export function PublicAutoRefresh() {
  usePublicAutoRefresh(0);
  return null;
}
