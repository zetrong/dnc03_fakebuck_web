import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/features/auth/refresh-session";
import type { AuthTokens } from "@/features/auth/types";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  sessionCookies,
} from "@/features/auth/session";

// Pages for signed-out users only; a signed-in user is sent to the home page.
// Every other page needs a session; a signed-out user is sent to /login.
const AUTH_PAGES = ["/login", "/register"];

type Session = {
  signedIn: boolean;
  // How the session cookies must change: new tokens, or cleared because
  // the refresh token is dead. null leaves them as they are.
  change: { tokens: AuthTokens } | "clear" | null;
};

// Runs before every page request, prefetch and Server Action (see matcher).
//
// 1. Keeps the session alive: the access cookie expires with its token, so
//    when it is gone but the refresh cookie is still there, trade the
//    refresh token for a new pair.
// 2. Sends the user to the right side of the sign-in wall.
//
// This is an optimistic check (it trusts that the cookies are there and
// does not verify the token): the api checks the access token on every
// call that needs one.
export async function proxy(request: NextRequest) {
  const session = await resolveSession(request);
  const isAuthPage = AUTH_PAGES.includes(request.nextUrl.pathname);

  if (!session.signedIn && !isAuthPage) {
    return redirectTo("/login", request, session);
  }
  if (session.signedIn && isAuthPage) {
    return redirectTo("/", request, session);
  }
  return continueWith(request, session);
}

async function resolveSession(request: NextRequest): Promise<Session> {
  if (request.cookies.has(ACCESS_TOKEN_COOKIE)) {
    return { signedIn: true, change: null };
  }

  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  if (!refreshToken) {
    return { signedIn: false, change: null };
  }

  const refreshed = await refreshSession(refreshToken);
  if (refreshed.ok) {
    return { signedIn: true, change: { tokens: refreshed.tokens } };
  }
  if (refreshed.reason === "invalid") {
    return { signedIn: false, change: "clear" };
  }
  // Api unavailable: treat as signed out for now, but keep the cookies so
  // the next request can try again.
  return { signedIn: false, change: null };
}

// Lets the request through, with the cookie changes applied to the request
// (for the page rendered now) and to the response (for the browser).
function continueWith(request: NextRequest, { change }: Session) {
  if (change === null) {
    return NextResponse.next();
  }

  if (change === "clear") {
    request.cookies.delete(ACCESS_TOKEN_COOKIE);
    request.cookies.delete(REFRESH_TOKEN_COOKIE);
  } else {
    for (const { name, value } of sessionCookies(change.tokens)) {
      request.cookies.set(name, value);
    }
  }

  const response = NextResponse.next({
    request: { headers: request.headers },
  });
  applyToResponse(response, change);
  return response;
}

function redirectTo(path: string, request: NextRequest, { change }: Session) {
  const response = NextResponse.redirect(new URL(path, request.url));
  if (change !== null) {
    applyToResponse(response, change);
  }
  return response;
}

function applyToResponse(
  response: NextResponse,
  change: { tokens: AuthTokens } | "clear",
) {
  if (change === "clear") {
    response.cookies.delete(ACCESS_TOKEN_COOKIE);
    response.cookies.delete(REFRESH_TOKEN_COOKIE);
    return;
  }
  for (const { name, value, options } of sessionCookies(change.tokens)) {
    response.cookies.set(name, value, options);
  }
}

export const config = {
  // Everything except Next's static files and files with an extension
  // (favicon.ico, images in public/, ...).
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
