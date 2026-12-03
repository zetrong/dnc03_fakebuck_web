import "server-only";
import { api, type ApiSuccess } from "@/lib/api";
import type { User } from "@/features/auth/types";
import type { PublicUser } from "@/features/profile/types";

// The api hands the file on to Cloudinary before answering, so uploads
// get longer than the client's default 10 s.
const UPLOAD_TIMEOUT_MS = 30_000;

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

// Both reject with VALIDATION_ERROR (400, field "image"),
// PAYLOAD_TOO_LARGE (413) or IMAGE_UPLOAD_FAILED (502), and answer the
// signed-in user with the new image URL.
export function uploadProfileImage(
  image: File,
  accessToken: string,
): Promise<User> {
  return putImage("/users/me/profile-image", image, accessToken);
}

export function uploadCoverImage(
  image: File,
  accessToken: string,
): Promise<User> {
  return putImage("/users/me/cover-image", image, accessToken);
}

async function putImage(
  path: string,
  image: File,
  accessToken: string,
): Promise<User> {
  const form = new FormData();
  form.append("image", image);
  // putForm sends multipart/form-data with its boundary in place of the
  // client's JSON Content-Type.
  const res = await api.putForm<ApiSuccess<User>>(path, form, {
    headers: { Authorization: `Bearer ${accessToken}` },
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return res.data.data;
}
