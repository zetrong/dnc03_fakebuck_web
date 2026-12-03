import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/current-user";

// Sends /profile to the signed-in user's /profile/[userId]. Reads the
// session cookie, so it renders inside <Suspense>; the redirect then
// happens mid-stream, on the client, instead of as an HTTP 307.
export async function RedirectToOwnProfile(): Promise<never> {
  const user = await getCurrentUser();
  redirect(`/profile/${user.id}`);
}
