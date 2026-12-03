import { UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import type { User } from "@/features/auth/types";
import { displayNameOf } from "@/features/profile/format";

type ProfileHeaderProps = {
  // email is only known on the signed-in user's own profile.
  user: Pick<User, "displayName" | "profileImageUrl" | "coverImageUrl"> &
    Partial<Pick<User, "email">>;
};

// Top of the profile page, like Facebook's: cover photo, the profile
// picture overlapping its bottom edge, and the name beside it.
export function ProfileHeader({ user }: ProfileHeaderProps) {
  const name = displayNameOf(user);

  return (
    <section className="bg-card shadow-sm">
      <div className="mx-auto max-w-[1100px] px-0 sm:px-4">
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

        <div className="flex flex-col items-center gap-3 px-4 pb-4 sm:flex-row sm:items-end sm:gap-4 sm:px-8">
          {/* Pulled up over the cover by half its height. */}
          <Avatar className="-mt-[84px] size-[168px] shrink-0 ring-4 ring-card">
            {user.profileImageUrl && (
              <AvatarImage src={user.profileImageUrl} alt={name} />
            )}
            <AvatarFallback>
              <UserIcon className="size-20" />
            </AvatarFallback>
          </Avatar>
          <h1 className="text-center text-[32px] leading-tight font-bold sm:mb-4 sm:text-left">
            {name}
          </h1>
        </div>

        <div className="px-4 sm:px-8">
          <Separator />
        </div>
      </div>
    </section>
  );
}
