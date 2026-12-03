import { Suspense } from "react";
import type { Metadata } from "next";
import { RedirectToOwnProfile } from "@/features/profile/components/redirect-to-own-profile";

export const metadata: Metadata = {
  title: "โปรไฟล์",
};

// Shortcut to the signed-in user's own profile at /profile/[userId].
export default function ProfilePage() {
  return (
    <Suspense>
      <RedirectToOwnProfile />
    </Suspense>
  );
}
