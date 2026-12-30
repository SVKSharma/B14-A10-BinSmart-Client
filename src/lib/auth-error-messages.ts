import { ApiError } from "@/lib/api";
import { PHONE_INVALID_MESSAGE, PHONE_REQUIRED_MESSAGE } from "@/lib/validation";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Check them and try again.",
  ACCOUNT_DISABLED:
    "This account has been disabled. Contact support if you think this is a mistake.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try signing in instead.",
  USER_ALREADY_EXISTS: "An account with this email already exists. Try signing in instead.",
  INVALID_EMAIL: "Enter a valid email address.",
  PHONE_REQUIRED: PHONE_REQUIRED_MESSAGE,
  INVALID_PHONE: PHONE_INVALID_MESSAGE,
  INVALID_NAME: "Full name is required.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  PASSWORD_TOO_LONG: "Password must be 128 characters or fewer.",
  PASSWORD_CHANGE_REQUIRED: "Change your temporary password before continuing.",
  PASSWORD_NOT_SET:
    "This account signs in with Google, so there's no Bin Smart password to change.",
  CREDENTIAL_ACCOUNT_NOT_FOUND:
    "This account signs in with Google, so there's no Bin Smart password to change.",
  PROFILE_INCOMPLETE: "Complete your profile before continuing.",
  SESSION_EXPIRED: "Your session expired. Please sign in again.",
  INVALID_TOKEN: "Your session expired. Please sign in again.",
  INVALID_ORIGIN:
    "Your session couldn't be verified for security reasons. Refresh the page and try again.",
  TOO_MANY_REQUESTS: "Too many attempts. Please wait a moment and try again.",
};

/** Messages for `?error=` query codes appended by the Better Auth OAuth callback. */
const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  account_not_linked:
    "An account with this email already exists. Sign in with your email and password instead.",
  ACCOUNT_DISABLED:
    "This account has been disabled. Contact support if you think this is a mistake.",
  account_disabled:
    "This account has been disabled. Contact support if you think this is a mistake.",
  access_denied: "Google sign-in was cancelled. You can try again whenever you're ready.",
  state_not_found:
    "Your sign-in session timed out before Google responded. Please try again.",
  please_restart_the_process:
    "Your sign-in session expired before Google responded. Please try again.",
  no_code: "Google didn't send a sign-in code. Please try again.",
  oauth_provider_not_found: "Google sign-in isn't available right now. Please use email instead.",
  unable_to_get_user_info:
    "We couldn't read your Google profile. Please try again or use email.",
  email_not_found:
    "Google didn't share an email address. Use a Google account with a verified email or sign up with email.",
  email_not_verified:
    "Your Google email isn't verified, so we couldn't create an account. Verify it with Google or sign up with email.",
  unable_to_link_account:
    "We couldn't link your Google account. Sign in with your original method instead.",
  internal_server_error: "Something went wrong on our side. Please try again shortly.",
  signup_disabled: "New sign-ups are temporarily unavailable. Please try again later.",
  invalid_code: "Google sign-in expired. Please try again.",
};

export function getOAuthErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return (
    OAUTH_ERROR_MESSAGES[code] ??
    "Google sign-in couldn't be completed. Please try again or use email."
  );
}

export function getAuthErrorMessage(code: string | undefined, fallback: string): string {
  if (!code) return fallback;
  return AUTH_ERROR_MESSAGES[code] ?? fallback;
}

/** Maps an `/api/me*` error (including `fields[]`) to a user-facing message. */
export function toFriendlyApiError(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): { message: string; code?: string; status?: number } {
  if (error instanceof ApiError) {
    return {
      message: getAuthErrorMessage(error.code, error.message || fallback),
      code: error.code,
      status: error.status,
    };
  }
  if (error instanceof Error && error.message) {
    return { message: error.message };
  }
  return { message: fallback };
}

/** Known Better Auth signup codes mapped to the form field they belong to. */
export function fieldForAuthErrorCode(code: string | undefined): string | null {
  switch (code) {
    case "INVALID_NAME":
      return "name";
    case "INVALID_EMAIL":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
    case "USER_ALREADY_EXISTS":
      return "email";
    case "PHONE_REQUIRED":
    case "INVALID_PHONE":
      return "phone";
    case "INVALID_PASSWORD":
    case "PASSWORD_TOO_SHORT":
    case "PASSWORD_TOO_LONG":
      return "password";
    default:
      return null;
  }
}
