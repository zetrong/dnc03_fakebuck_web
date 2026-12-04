import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/current-user";
import { getAccessToken } from "@/features/auth/session";
import { getFriends } from "@/features/friend/api/friend.api";
import { FriendCard } from "@/features/friend/components/friend-card";
import { FriendGrid } from "@/features/friend/components/friend-grid";

// /friends/list: the signed-in user's friends, most recent first. Same
// loading rules as IncomingRequestsView.
export async function FriendsListView() {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    redirect("/login");
  }

  // Shares the header's GET /auth/me (cache() per request).
  const me = await getCurrentUser();
  const friends = await getFriends(me.id, accessToken);

  return (
    <FriendGrid title="เพื่อนทั้งหมด" count={friends.length} empty="ยังไม่มีเพื่อน">
      {friends.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="FRIENDS" />
      ))}
    </FriendGrid>
  );
}
