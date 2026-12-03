import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileSkeleton } from "@/features/profile/components/profile-skeleton";
import { RedirectToOwnProfile } from "@/features/profile/components/redirect-to-own-profile";

export const metadata: Metadata = {
  title: "โปรไฟล์",
};

// Shortcut to the signed-in user's own profile at /profile/[userId].
export default function ProfilePage() {
  return (
    // The profile it redirects to looks the same while loading.
    <Suspense fallback={<ProfileSkeleton />}>
      <RedirectToOwnProfile />
    </Suspense>
  );
}
