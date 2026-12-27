"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ApiError,
  SESSION_INVALID_EVENT,
  apiFetchData,
  getApiErrorMessage,
} from "@/lib/api";
import { clearAuthToken } from "@/lib/auth-token";
import { authClient, normalizeAuthError } from "@/lib/auth-client";
import type { MeUser } from "@/lib/auth-types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

interface AuthContextValue {
  status: AuthStatus;
  user: MeUser | null;
  error: string | null;
  /** Re-read `GET /api/me` without forcing a loading state. */
  refresh: () => Promise<MeUser | null>;
  /** Retry after a load failure: shows the loading skeleton first. */
  retry: () => Promise<MeUser | null>;
  /** Revokes the server session, clears the in-memory JWT and local auth state. */
  signOut: () => Promise<void>;
  /** Applies an authoritative `/api/me` payload returned by a profile mutation. */
  setUser: (user: MeUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function isSessionInvalidError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 401 ||
      (error.status === 403 && error.code === "ACCOUNT_DISABLED"))
  );
}

type MeResult =
  | { kind: "authenticated"; user: MeUser }
  | { kind: "unauthenticated" }
  | { kind: "error"; message: string };

async function fetchMeState(): Promise<MeResult> {
  try {
    const user = await apiFetchData<MeUser>("/api/me", {
      notifyOnAuthError: false,
    });
    return { kind: "authenticated", user };
  } catch (caught) {
    if (isSessionInvalidError(caught)) return { kind: "unauthenticated" };
    return {
      kind: "error",
      message: getApiErrorMessage(
        caught,
        "We couldn't check your session. Please try again.",
      ),
    };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUserState] = useState<MeUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  async function refresh(): Promise<MeUser | null> {
    const id = ++requestId.current;
    const result = await fetchMeState();
    if (id !== requestId.current) {
      return result.kind === "authenticated" ? result.user : null;
    }
    if (result.kind === "authenticated") {
      setUserState(result.user);
      setStatus("authenticated");
      setError(null);
      return result.user;
    }
    if (result.kind === "unauthenticated") {
      setUserState(null);
      setStatus("unauthenticated");
      setError(null);
      return null;
    }
    setStatus((current) => (current === "authenticated" ? current : "error"));
    setError(result.message);
    return null;
  }

  async function retry(): Promise<MeUser | null> {
    setStatus("loading");
    setError(null);
    return refresh();
  }

  async function signOut(): Promise<void> {
    let result: Awaited<ReturnType<typeof authClient.signOut>>;
    try {
      result = await authClient.signOut();
    } catch (caught) {
      throw new Error(
        normalizeAuthError(
          caught,
          "We couldn't sign you out. Please try again.",
        ).message,
      );
    }
    if (result.error) {
      throw new Error(
        normalizeAuthError(
          result.error,
          "We couldn't sign you out. Please try again.",
        ).message,
      );
    }
    clearAuthToken();
    requestId.current += 1;
    setUserState(null);
    setStatus("unauthenticated");
    setError(null);
  }

  function setUser(next: MeUser | null) {
    requestId.current += 1;
    setUserState(next);
    setStatus(next ? "authenticated" : "unauthenticated");
    setError(null);
  }

  useEffect(() => {
    let cancelled = false;
    const id = ++requestId.current;
    void fetchMeState().then((result) => {
      if (cancelled || id !== requestId.current) return;
      if (result.kind === "authenticated") {
        setUserState(result.user);
        setStatus("authenticated");
        setError(null);
      } else if (result.kind === "unauthenticated") {
        setUserState(null);
        setStatus("unauthenticated");
        setError(null);
      } else {
        setStatus("error");
        setError(result.message);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Business API calls broadcast here on 401 / disabled-account 403 so every
  // guard reacts immediately instead of waiting for the next `/api/me` poll.
  useEffect(() => {
    function handleSessionInvalid() {
      clearAuthToken();
      requestId.current += 1;
      setUserState(null);
      setStatus("unauthenticated");
      setError(null);
    }
    window.addEventListener(SESSION_INVALID_EVENT, handleSessionInvalid);
    return () => {
      window.removeEventListener(SESSION_INVALID_EVENT, handleSessionInvalid);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ status, user, error, refresh, retry, signOut, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
