import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileSkeleton } from "@/features/profile/components/profile-skeleton";
import { UserProfile } from "@/features/profile/components/user-profile";

export const metadata: Metadata = {
  title: "โปรไฟล์",
};

export default function UserProfilePage({
  params,
}: PageProps<"/profile/[userId]">) {
  // params and the session cookie are request data, so with
  // cacheComponents they are read behind a Suspense boundary.
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      {params.then(({ userId }) => (
        <UserProfile userId={userId} />
      ))}
    </Suspense>
  );
}
