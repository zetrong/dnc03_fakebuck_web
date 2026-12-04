import Link from "next/link";
import { Card } from "@/components/ui/card";
import { FriendshipButtons } from "@/features/friend/components/friendship-buttons";
import { UserPhoto } from "@/features/friend/components/user-photo";
import type { FriendshipStatus, UserSummary } from "@/features/friend/types";
import { displayNameOf } from "@/features/profile/format";

type FriendCardProps = {
  user: UserSummary;
  // Known from the list the card is in, so no status request per card.
  status: FriendshipStatus;
};

// One person on a /friends page: photo and name (both link to their
// profile) and the same friend buttons as on the profile.
export function FriendCard({ user, status }: FriendCardProps) {
  const name = displayNameOf(user);
  const href = `/profile/${encodeURIComponent(user.id)}`;

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <Link href={href} tabIndex={-1} aria-hidden>
        <UserPhoto
          src={user.profileImageUrl}
          alt=""
          sizes="(min-width: 1024px) 220px, (min-width: 640px) 33vw, 50vw"
        />
      </Link>
      <div className="flex flex-col gap-3 p-3">
        <Link
          href={href}
          className="truncate font-semibold hover:underline"
          title={name}
        >
          {name}
        </Link>
        <FriendshipButtons
          userId={user.id}
          name={name}
          status={status}
          stacked
        />
      </div>
    </Card>
  );
}
