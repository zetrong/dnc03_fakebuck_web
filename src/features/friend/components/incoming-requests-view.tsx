import "server-only";
import { redirect } from "next/navigation";
import { getAccessToken } from "@/features/auth/session";
import { getIncomingFriendRequests } from "@/features/friend/api/friend.api";
import { FriendCard } from "@/features/friend/components/friend-card";
import { FriendGrid } from "@/features/friend/components/friend-grid";

// /friends: requests others sent us, newest first. Reads the session
// cookie, so it must render inside <Suspense> (cacheComponents). Errors
// go to (main)/error.tsx.
export async function IncomingRequestsView() {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    // proxy.ts couldn't refresh the session; same as its route guard.
    redirect("/login");
  }

  const requests = await getIncomingFriendRequests(accessToken);

  return (
    <FriendGrid
      title="คำขอเป็นเพื่อน"
      count={requests.length}
      empty="ยังไม่มีคำขอเป็นเพื่อน"
    >
      {requests.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="INCOMING_REQUEST" />
      ))}
    </FriendGrid>
  );
}
