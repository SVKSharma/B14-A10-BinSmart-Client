"use client";

import { useState, type ReactNode } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { MotionConfig } from "motion/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import { AuthProvider } from "@/providers/auth-provider";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}

/**
 * Network blips, timeouts, rate limits and 5xx responses are transient and
 * worth retrying. Deterministic 4xx responses (auth, validation, not found)
 * fail fast.
 */
function isRetryableQueryError(error: unknown): boolean {
  if (error instanceof ApiError) {
    if (error.status === 0) return true;
    if (error.status === 408 || error.status === 425 || error.status === 429) {
      return true;
    }
    return error.status >= 500;
  }
  return true;
}

const MAX_QUERY_RETRIES = 3;
const ERROR_RETRY_INTERVAL_MS = 12_000;

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Returning to a tab or reconnecting should refresh stale/failed data
        // instead of leaving a section stuck until the user clicks retry.
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        retry(failureCount, error) {
          return isRetryableQueryError(error) && failureCount < MAX_QUERY_RETRIES;
        },
        retryDelay(attemptIndex) {
          return Math.min(1_000 * 2 ** attemptIndex, 8_000);
        },
        // After retries are exhausted, keep quietly retrying active error
        // sections at a gentle interval (only while visible and idle). Once a
        // request succeeds the error state clears and the interval stops.
        refetchInterval(query) {
          if (
            query.state.status === "error" &&
            query.state.fetchStatus === "idle" &&
            isRetryableQueryError(query.state.error)
          ) {
            return ERROR_RETRY_INTERVAL_MS;
          }
          return false;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
