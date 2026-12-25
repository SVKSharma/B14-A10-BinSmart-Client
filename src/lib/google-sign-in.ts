"use client";

/**
 * Google sign-in starts a full-page redirect to accounts.google.com. Better
 * Auth's client redirect plugin performs that navigation automatically when
 * `/api/auth/sign-in/social` responds with `{ url, redirect: true }`.
 *
 * The callback lands on `/auth/continue`, which resolves the authoritative
 * `/api/me` payload (including forced password change and phone onboarding)
 * instead of trusting the OAuth callback URL alone.
 */
import { authClient, normalizeAuthError } from "@/lib/auth-client";
import { withNextParam } from "@/lib/auth-routes";

export async function startGoogleSignIn(
  nextParam?: string | null,
): Promise<{ error?: string }> {
  try {
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: withNextParam("/auth/continue", nextParam),
      errorCallbackURL: "/login",
    });
    if (result.error) {
      return {
        error: normalizeAuthError(
          result.error,
          "Google sign-in couldn't start. Please try again or use email.",
        ).message,
      };
    }
    return {};
  } catch (caught) {
    return {
      error: normalizeAuthError(
        caught,
        "Google sign-in couldn't start. Please try again or use email.",
      ).message,
    };
  }
}
