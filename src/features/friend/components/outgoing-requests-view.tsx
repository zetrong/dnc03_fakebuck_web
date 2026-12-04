import "server-only";
import { redirect } from "next/navigation";
import { getAccessToken } from "@/features/auth/session";
import { getOutgoingFriendRequests } from "@/features/friend/api/friend.api";
import { FriendCard } from "@/features/friend/components/friend-card";
import { FriendGrid } from "@/features/friend/components/friend-grid";

// /friends/sent: requests we sent that are still waiting, newest first.
// Same loading rules as IncomingRequestsView.
export async function OutgoingRequestsView() {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    redirect("/login");
  }

  const requests = await getOutgoingFriendRequests(accessToken);

  return (
    <FriendGrid
      title="คำขอที่ส่งไป"
      count={requests.length}
      empty="ยังไม่มีคำขอที่ส่งไป"
    >
      {requests.map(({ user }) => (
        <FriendCard key={user.id} user={user} status="OUTGOING_REQUEST" />
      ))}
    </FriendGrid>
  );
}
