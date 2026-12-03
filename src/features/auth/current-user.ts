import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getMe } from "@/features/auth/api/auth.api";
import { getAccessToken } from "@/features/auth/session";
import type { User } from "@/features/auth/types";

/**
 * The signed-in user from GET /auth/me, fetched once per request however
 * many components ask. Reads the session cookie, so call it inside
 * <Suspense> (cacheComponents). Rejects with ApiError when the api fails.
 */
export const getCurrentUser = cache(async (): Promise<User> => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    // proxy.ts couldn't refresh the session; same as its route guard.
    redirect("/login");
  }
  return getMe(accessToken);
});
