import "server-only";
import { api, type ApiSuccess } from "@/lib/api";
import type { PublicUser } from "@/features/profile/types";

// HTTP only: unwraps { data } and lets ApiError bubble up to the caller.

// Rejects with USER_NOT_FOUND (404) for an unknown id and
// VALIDATION_ERROR (400) for an id that is not a UUID.
export async function getUserById(
  id: string,
  accessToken: string,
): Promise<PublicUser> {
  // Encoded so an id from the URL can't reach another api path.
  const res = await api.get<ApiSuccess<PublicUser>>(
    `/users/${encodeURIComponent(id)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  return res.data.data;
}
