import "server-only";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAccessToken } from "@/features/auth/session";
import { getFriends } from "@/features/friend/api/friend.api";
import { UserPhoto } from "@/features/friend/components/user-photo";
import { displayNameOf } from "@/features/profile/format";

// Like Facebook's profile card: the count and the first few friends.
const SHOWN_FRIENDS = 9;

type ProfileFriendsCardProps = {
  // The profile's user, as the api returned it.
  userId: string;
  // Only the owner gets the link: /friends/list lists the signed-in
  // user's friends, and there is no full list page for anyone else yet.
  isOwner: boolean;
};

// The "เพื่อน" card on a profile (anyone's). Loads the friends on its own,
// inside <Suspense> with ProfileFriendsCardSkeleton, so the rest of the
// profile doesn't wait for it. Errors go to (main)/error.tsx.
export async function ProfileFriendsCard({
  userId,
  isOwner,
}: ProfileFriendsCardProps) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    // proxy.ts couldn't refresh the session; same as its route guard.
    redirect("/login");
  }

  // Most recent first, so the card shows the newest friends.
  const friends = await getFriends(userId, accessToken);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">เพื่อน</CardTitle>
        <CardDescription>{friends.length} คน</CardDescription>
        {isOwner && (
          <CardAction>
            <Link
              href="/friends/list"
              className="text-[15px] text-primary hover:underline"
            >
              ดูเพื่อนทั้งหมด
            </Link>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {friends.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">ยังไม่มีเพื่อน</p>
        ) : (
          <ul className="grid grid-cols-3 gap-x-3 gap-y-4">
            {friends.slice(0, SHOWN_FRIENDS).map(({ user }) => {
              const name = displayNameOf(user);
              return (
                <li key={user.id}>
                  <Link
                    href={`/profile/${encodeURIComponent(user.id)}`}
                    className="group flex flex-col gap-1"
                    title={name}
                  >
                    <UserPhoto
                      src={user.profileImageUrl}
                      alt=""
                      sizes="(min-width: 1024px) 104px, 30vw"
                      className="rounded-lg"
                    />
                    <span className="truncate text-[13px] font-semibold group-hover:underline">
                      {name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// Fallback of ProfileFriendsCard, and part of ProfileSkeleton.
export function ProfileFriendsCardSkeleton() {
  return (
    <Card role="status" aria-label="กำลังโหลดรายชื่อเพื่อน">
      <CardHeader>
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-4 w-12" />
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-x-3 gap-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-1">
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
