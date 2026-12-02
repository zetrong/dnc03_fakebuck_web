import "server-only";
import { refreshTokens } from "@/features/auth/api/auth.api";
import type { AuthTokens } from "@/features/auth/types";
import { ApiError } from "@/lib/api";

export type RefreshResult =
  | { ok: true; tokens: AuthTokens }
  // invalid: the api rejected the refresh token (expired, revoked, unknown).
  // unavailable: no usable answer (api down, timeout, 5xx); try again later.
  | { ok: false; reason: "invalid" | "unavailable" };

// Several requests often arrive at once with the same expired session
// (a page plus its prefetches). Each refresh token works only once, so
// they all share the first request's result instead of racing: a loser
// would get 401 and log the user out. Kept as long as the api's reuse
// grace period (REUSE_GRACE_PERIOD_SECONDS = 10).
//
// This lives in process memory, so it only dedupes within one Next server
// process; with several instances the api's grace period still keeps a
// lost race from revoking the session.
const SHARE_RESULT_MS = 10_000;

const recent = new Map<
  string,
  { result: Promise<RefreshResult>; startedAt: number }
>();

/** Trades a refresh token for a new pair. Never throws. */
export function refreshSession(refreshToken: string): Promise<RefreshResult> {
  const now = Date.now();
  for (const [token, entry] of recent) {
    if (now - entry.startedAt > SHARE_RESULT_MS) recent.delete(token);
  }

  const shared = recent.get(refreshToken);
  if (shared) return shared.result;

  const result = callRefresh(refreshToken);
  recent.set(refreshToken, { result, startedAt: now });
  // A failure that may be temporary is not shared: the next request retries.
  void result.then((r) => {
    if (!r.ok && r.reason === "unavailable") recent.delete(refreshToken);
  });
  return result;
}

async function callRefresh(refreshToken: string): Promise<RefreshResult> {
  try {
    return { ok: true, tokens: await refreshTokens({ refreshToken }) };
  } catch (e) {
    if (e instanceof ApiError && e.code === "INVALID_REFRESH_TOKEN") {
      return { ok: false, reason: "invalid" };
    }
    console.error("refreshSession: could not refresh the session", e);
    return { ok: false, reason: "unavailable" };
  }
}
