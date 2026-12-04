import { Suspense } from "react";
import type { Metadata } from "next";
import { FriendGridSkeleton } from "@/features/friend/components/friend-grid-skeleton";
import { FriendsListView } from "@/features/friend/components/friends-list-view";

export const metadata: Metadata = {
  title: "เพื่อนทั้งหมด",
};

export default function FriendsListPage() {
  return (
    <Suspense fallback={<FriendGridSkeleton label="เพื่อนทั้งหมด" />}>
      <FriendsListView />
    </Suspense>
  );
}
