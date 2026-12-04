import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FRIEND_GRID_CLASS } from "@/features/friend/components/friend-grid";

// Shown while a /friends page loads: the heading and a few cards the size
// of FriendCard, so the page doesn't jump when the list streams in.
export function FriendGridSkeleton({ label }: { label: string }) {
  return (
    <section
      role="status"
      aria-label={`กำลังโหลด${label}`}
      className="flex flex-col gap-4"
    >
      <Skeleton className="h-7 w-48" />
      <div className={FRIEND_GRID_CLASS}>
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="gap-0 overflow-hidden py-0">
            <Skeleton className="aspect-square rounded-none" />
            <div className="flex flex-col gap-3 p-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-8 w-full" />
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
