import { Suspense } from "react";
import type { Metadata } from "next";
import { FriendGridSkeleton } from "@/features/friend/components/friend-grid-skeleton";
import { IncomingRequestsView } from "@/features/friend/components/incoming-requests-view";

export const metadata: Metadata = {
  title: "คำขอเป็นเพื่อน",
};

export default function FriendRequestsPage() {
  // The session cookie is request data, so it is read behind Suspense.
  return (
    <Suspense fallback={<FriendGridSkeleton label="คำขอเป็นเพื่อน" />}>
      <IncomingRequestsView />
    </Suspense>
  );
}
