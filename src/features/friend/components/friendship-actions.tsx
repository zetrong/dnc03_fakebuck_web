import "server-only";
import { redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { getAccessToken } from "@/features/auth/session";
import { getFriendshipStatus } from "@/features/friend/api/friend.api";
import { FriendshipButtons } from "@/features/friend/components/friendship-buttons";
import { cn } from "@/lib/utils";

type FriendshipActionsProps = {
  // The profile's user, as the api returned it (lowercase id).
  userId: string;
  name: string;
  className?: string;
};

// The friend buttons on someone else's profile: loads how the signed-in
// user relates to them. Reads the session cookie, so it must render
// inside <Suspense> (cacheComponents), with FriendshipActionsSkeleton.
export async function FriendshipActions({
  userId,
  name,
  className,
}: FriendshipActionsProps) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    // proxy.ts couldn't refresh the session; same as its route guard.
    redirect("/login");
  }

  // Errors go to (main)/error.tsx like the rest of the profile's data.
  const status = await getFriendshipStatus(userId, accessToken);

  return (
    <FriendshipButtons
      userId={userId}
      name={name}
      status={status}
      className={className}
    />
  );
}

// Same size as the widest common button ("เพิ่มเพื่อน").
export function FriendshipActionsSkeleton({
  className,
}: {
  className?: string;
}) {
  return <Skeleton className={cn("h-8 w-32", className)} />;
}
