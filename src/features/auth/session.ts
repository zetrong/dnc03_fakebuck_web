import "server-only";
import { cookies } from "next/headers";
import type { AuthTokens } from "@/features/auth/types";

// The api's tokens live in httpOnly cookies set by the Next server, so
// browser JavaScript can never read them. Only Server Actions / Route
// Handlers may call setSession / clearSession (cookies can't be set or
// deleted while rendering).

export const ACCESS_TOKEN_COOKIE = "access_token";
export const REFRESH_TOKEN_COOKIE = "refresh_token";

// The api does not return the refresh token's lifetime; it is fixed at
// 15 days from issue (api/docs/api/auth/login.md). Keep in sync.
const REFRESH_TOKEN_MAX_AGE = 15 * 24 * 60 * 60;

const baseCookie = {
  httpOnly: true,
  // Plain http in dev (localhost); https only in production.
  secure: process.env.NODE_ENV === "production",
  // lax: sent on top-level navigation from other sites, not on their
  // cross-site subrequests/POSTs.
  sameSite: "lax",
  path: "/",
} as const;

export async function setSession(tokens: AuthTokens): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(ACCESS_TOKEN_COOKIE, tokens.accessToken, {
    ...baseCookie,
    maxAge: tokens.expiresIn,
  });
  cookieStore.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken, {
    ...baseCookie,
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
}

export async function getRefreshToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
}
