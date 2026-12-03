import { UserIcon } from "lucide-react";
import { Suspense } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import type { User } from "@/features/auth/types";
import {
  FriendshipActions,
  FriendshipActionsSkeleton,
} from "@/features/friend/components/friendship-actions";
import { ProfileImageUploadButton } from "@/features/profile/components/profile-image-upload-button";
import { displayNameOf } from "@/features/profile/format";

type ProfileHeaderProps = {
  // email is only known on the signed-in user's own profile.
  user: Pick<User, "id" | "displayName" | "profileImageUrl" | "coverImageUrl"> &
    Partial<Pick<User, "email">>;
  // The viewer is this profile's owner: show the image upload buttons,
  // otherwise the friend buttons.
  isOwner: boolean;
};

// Top of the profile page, like Facebook's: cover photo, the profile
// picture overlapping its bottom edge, and the name beside it.
export function ProfileHeader({ user, isOwner }: ProfileHeaderProps) {
  const name = displayNameOf(user);

  return (
    <section className="bg-card shadow-sm">
      <div className="mx-auto max-w-[1100px] px-0 sm:px-4">
        {/* The button sits beside the cover, not in it: children of
            role="img" are hidden from screen readers. */}
        <div className="relative">
          {/* Cover: the photo when set, otherwise a grey gradient. */}
          <div
            role={user.coverImageUrl ? "img" : undefined}
            aria-label={user.coverImageUrl ? `รูปหน้าปกของ ${name}` : undefined}
            className="h-48 bg-linear-to-b from-secondary to-muted-foreground/40 bg-cover bg-center sm:h-72 sm:rounded-b-lg lg:h-[400px]"
            style={
              user.coverImageUrl
                ? { backgroundImage: `url(${user.coverImageUrl})` }
                : undefined
            }
          />
          {isOwner && (
            <ProfileImageUploadButton
              kind="cover"
              className="absolute right-4 bottom-4"
            />
          )}
        </div>

        <div className="flex flex-col items-center gap-3 px-4 pb-4 sm:flex-row sm:items-end sm:gap-4 sm:px-8">
          {/* Pulled up over the cover by half its height. */}
          <div className="relative -mt-[84px] shrink-0">
            <Avatar className="size-[168px] ring-4 ring-card">
              {user.profileImageUrl && (
                <AvatarImage src={user.profileImageUrl} alt={name} />
              )}
              <AvatarFallback>
                <UserIcon className="size-20" />
              </AvatarFallback>
            </Avatar>
            {isOwner && (
              <ProfileImageUploadButton
                kind="profile"
                className="absolute right-2 bottom-2"
              />
            )}
          </div>
          <h1 className="text-center text-[32px] leading-tight font-bold sm:mb-4 sm:text-left">
            {name}
          </h1>
          {/* Loads the friendship status on its own, so the rest of the
              profile doesn't wait for it. */}
          {!isOwner && (
            <Suspense
              fallback={
                <FriendshipActionsSkeleton className="sm:mb-4 md:ml-auto" />
              }
            >
              <FriendshipActions
                userId={user.id}
                name={name}
                className="sm:mb-4 md:ml-auto"
              />
            </Suspense>
          )}
        </div>

        <div className="px-4 sm:px-8">
          <Separator />
        </div>
      </div>
    </section>
  );
}
