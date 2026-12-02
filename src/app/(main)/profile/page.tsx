import type { Metadata } from "next";
import { ProfileHeader } from "@/features/profile/components/profile-header";
import { ProfileIntro } from "@/features/profile/components/profile-intro";
import { PLACEHOLDER_USER } from "@/features/profile/placeholder-user";

export const metadata: Metadata = {
  title: "โปรไฟล์",
};

export default function ProfilePage() {
  // Placeholder until the page loads the signed-in user from GET /auth/me.
  const user = PLACEHOLDER_USER;

  return (
    <>
      <ProfileHeader user={user} />
      <div className="mx-auto max-w-[1100px] p-4">
        <div className="w-full lg:max-w-[360px]">
          <ProfileIntro user={user} />
        </div>
      </div>
    </>
  );
}
