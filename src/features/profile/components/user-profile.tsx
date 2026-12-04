import "server-only";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/features/auth/current-user";
import { getAccessToken } from "@/features/auth/session";
import {
  ProfileFriendsCard,
  ProfileFriendsCardSkeleton,
} from "@/features/friend/components/profile-friends-card";
import { getUserById } from "@/features/profile/api/profile.api";
import { ProfileHeader } from "@/features/profile/components/profile-header";
import { ProfileIntro } from "@/features/profile/components/profile-intro";
import type { PublicUser } from "@/features/profile/types";
import { ApiError } from "@/lib/api";

// Codes for an id that names no user: unknown, or not a UUID at all.
const NOT_FOUND_CODES = new Set(["USER_NOT_FOUND", "VALIDATION_ERROR"]);

// Someone's profile, loaded from GET /users/:id. Reads the session
// cookie, so it must render inside <Suspense> (cacheComponents).
export async function UserProfile({ userId }: { userId: string }) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    // proxy.ts couldn't refresh the session; same as its route guard.
    redirect("/login");
  }

  let user: PublicUser;
  try {
    user = await getUserById(userId, accessToken);
  } catch (e) {
    if (e instanceof ApiError && NOT_FOUND_CODES.has(e.code)) {
      notFound();
    }
    // Anything else is unexpected: let the error boundary show it.
    throw e;
  }

  // Shares the header's GET /auth/me (cache() per request). Compared with
  // the id the api returned, not the URL's, which may differ in case.
  const currentUser = await getCurrentUser();
  const isOwner = currentUser.id === user.id;

  return (
    <>
      <ProfileHeader user={user} isOwner={isOwner} />
      <div className="mx-auto max-w-[1100px] p-4">
        <div className="flex w-full flex-col gap-4 lg:max-w-[360px]">
          <ProfileIntro user={user} />
          <Suspense fallback={<ProfileFriendsCardSkeleton />}>
            <ProfileFriendsCard userId={user.id} isOwner={isOwner} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
