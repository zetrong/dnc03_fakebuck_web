import { Clock3Icon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { User } from "@/features/auth/types";
import { formatJoined } from "@/features/profile/format";

type ProfileIntroProps = {
  user: Pick<User, "bio" | "createdAt">;
};

// The "แนะนำตัว" card: bio (when set) and the month the user joined.
export function ProfileIntro({ user }: ProfileIntroProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-bold">แนะนำตัว</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-[15px]">
        {user.bio && <p className="text-center">{user.bio}</p>}
        <p className="flex items-center gap-3">
          <Clock3Icon className="size-5 shrink-0 text-muted-foreground" />
          {formatJoined(user.createdAt)}
        </p>
      </CardContent>
    </Card>
  );
}
