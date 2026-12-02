"use server";

import { logoutUser } from "@/features/auth/api/auth.api";
import { clearSession, getRefreshToken } from "@/features/auth/session";

// Always ends signed out on this device, even when the api call fails.
// Does not redirect: the caller reloads /login in full instead (see
// AccountMenu), so no state of the signed-in pages survives in the
// browser. With cacheComponents, Next keeps visited pages alive in hidden
// <Activity> boundaries across client-side navigations.
export async function logoutAction(): Promise<void> {
  const refreshToken = await getRefreshToken();

  // No cookie (expired or already logged out): nothing to revoke.
  if (refreshToken) {
    try {
      await logoutUser({ refreshToken });
    } catch (e) {
      // The cookies go anyway; the token just stays valid on the api until
      // it expires. Worth seeing in server logs.
      console.error("logoutAction: could not revoke the refresh token", e);
    }
  }

  await clearSession();
}
