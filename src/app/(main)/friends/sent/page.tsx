import { Suspense } from "react";
import type { Metadata } from "next";
import { FriendGridSkeleton } from "@/features/friend/components/friend-grid-skeleton";
import { OutgoingRequestsView } from "@/features/friend/components/outgoing-requests-view";

export const metadata: Metadata = {
  title: "คำขอที่ส่งไป",
};

export default function SentFriendRequestsPage() {
  return (
    <Suspense fallback={<FriendGridSkeleton label="คำขอที่ส่งไป" />}>
      <OutgoingRequestsView />
    </Suspense>
  );
}
