import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileFriendsCardSkeleton } from "@/features/friend/components/profile-friends-card";

// Shown while a profile loads. Same boxes and sizes as ProfileHeader and
// ProfileIntro, so the page doesn't jump when the real one streams in.
export function ProfileSkeleton() {
  return (
    <div role="status" aria-label="กำลังโหลดโปรไฟล์">
      <section className="bg-card shadow-sm">
        <div className="mx-auto max-w-[1100px] px-0 sm:px-4">
          <Skeleton className="h-48 rounded-none sm:h-72 sm:rounded-b-lg lg:h-[400px]" />

          <div className="flex flex-col items-center gap-3 px-4 pb-4 sm:flex-row sm:items-end sm:gap-4 sm:px-8">
            {/* bg-card under the pulse keeps the cover from showing through. */}
            <div className="-mt-[84px] shrink-0 rounded-full bg-card ring-4 ring-card">
              <Skeleton className="size-[168px] rounded-full" />
            </div>
            <Skeleton className="h-10 w-56 sm:mb-4" />
          </div>

          <div className="px-4 sm:px-8">
            <Separator />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1100px] p-4">
        <div className="flex w-full flex-col gap-4 lg:max-w-[360px]">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-24" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-40" />
            </CardContent>
          </Card>
          <ProfileFriendsCardSkeleton />
        </div>
      </div>
    </div>
  );
}
