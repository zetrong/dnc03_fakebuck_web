import "server-only";
import { cookies } from "next/headers";
import type { AuthTokens } from "@/features/auth/types";

// The api's tokens live in httpOnly cookies set by the Next server, so
// browser JavaScript can never read them. Cookies can't be set or deleted
// while rendering: setSession / clearSession work in Server Actions and
// Route Handlers, and src/proxy.ts sets the same cookies through
// sessionCookies() when it refreshes the tokens.

export const ACCESS_TOKEN_COOKIE = "access_token";
export const REFRESH_TOKEN_COOKIE = "refresh_token";

// The api does not return the refresh token's lifetime; it is fixed at
// 15 days from issue (api/docs/api/auth/login.md). Keep in sync.
const REFRESH_TOKEN_MAX_AGE = 15 * 24 * 60 * 60;

// The access cookie expires this much before the token itself, so a
// request that still carries the cookie has at least this long left to
// use the token. Once the cookie is gone, proxy.ts refreshes the tokens.
const ACCESS_TOKEN_EXPIRY_MARGIN = 30;

const baseCookie = {
  httpOnly: true,
  // Plain http in dev (localhost); https only in production.
  secure: process.env.NODE_ENV === "production",
  // lax: sent on top-level navigation from other sites, not on their
  // cross-site subrequests/POSTs.
  sameSite: "lax",
  path: "/",
} as const;

export type SessionCookie = {
  name: string;
  value: string;
  options: typeof baseCookie & { maxAge: number };
};

/** The two cookies that hold a session, ready to set on any cookie store. */
export function sessionCookies(tokens: AuthTokens): SessionCookie[] {
  return [
    {
      name: ACCESS_TOKEN_COOKIE,
      value: tokens.accessToken,
      options: {
        ...baseCookie,
        maxAge: Math.max(tokens.expiresIn - ACCESS_TOKEN_EXPIRY_MARGIN, 0),
      },
    },
    {
      name: REFRESH_TOKEN_COOKIE,
      value: tokens.refreshToken,
      options: { ...baseCookie, maxAge: REFRESH_TOKEN_MAX_AGE },
    },
  ];
}

export async function setSession(tokens: AuthTokens): Promise<void> {
  const cookieStore = await cookies();
  for (const { name, value, options } of sessionCookies(tokens)) {
    cookieStore.set(name, value, options);
  }
}

// For api calls made while rendering. proxy.ts has already refreshed it
// when it was missing, so it is only absent when the session is gone.
export async function getAccessToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
}

// For a Server Action whose access token the api rejected (401) while the
// cookie was still there. The refresh token is kept: on the next request
// proxy.ts finds no access cookie and refreshes, or sends the user to
// /login if the refresh token is no good either.
export async function clearAccessToken(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
}
