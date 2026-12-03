"use client";

import { useTransition } from "react";
import Link from "next/link";
import {
  ChevronRightIcon,
  CircleHelpIcon,
  LogOutIcon,
  MessageSquareWarningIcon,
  MoonIcon,
  SettingsIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/features/auth/actions/logout.action";
import type { User } from "@/features/auth/types";
import { displayNameOf } from "@/features/profile/format";

// One row of the menu: icon in a grey circle, label, and a chevron when the
// row opens a sub-page on Facebook.
function MenuRow({
  icon: Icon,
  label,
  hasChevron = false,
}: {
  icon: LucideIcon;
  label: string;
  hasChevron?: boolean;
}) {
  return (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
        <Icon className="size-5 text-foreground" />
      </span>
      <span className="flex-1">{label}</span>
      {hasChevron && (
        <ChevronRightIcon className="size-6 text-muted-foreground" />
      )}
    </>
  );
}

const ITEM = "gap-3 rounded-lg p-2 text-[15px] font-medium";

export type AccountMenuUser = Pick<
  User,
  "id" | "email" | "displayName" | "profileImageUrl"
>;

// The signed-in user's picture, or a person icon when there is none.
function UserAvatar({
  user,
  className,
}: {
  user: AccountMenuUser | null;
  className: string;
}) {
  return (
    <Avatar className={className}>
      {user?.profileImageUrl && (
        <AvatarImage src={user.profileImageUrl} alt={displayNameOf(user)} />
      )}
      <AvatarFallback>
        <UserIcon />
      </AvatarFallback>
    </Avatar>
  );
}

// The avatar button at the far right of the header and its account menu,
// laid out like Facebook's. user is null while it loads or when it could
// not be loaded: the menu then has no profile card, but logout still works.
export function AccountMenu({ user }: { user: AccountMenuUser | null }) {
  const [isLoggingOut, startLogout] = useTransition();

  function handleLogout(event: Event) {
    // Keep the menu open to show progress until /login has loaded.
    event.preventDefault();
    startLogout(async () => {
      try {
        // Only throws if the Next server itself can't be reached.
        await logoutAction();
      } catch (e) {
        // Caught so it doesn't bubble to the error boundary. Still signed
        // in, so the menu simply stays usable for another try.
        console.error(e);
        return;
      }
      // A full reload, not router.replace: drops every page Next keeps
      // alive in the browser, so nothing of this session stays in memory.
      window.location.replace("/login");
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label="บัญชีของคุณ"
          className="size-10 rounded-full p-0"
        >
          <UserAvatar user={user} className="size-10" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        // 360px like Facebook, but never wider than a phone screen.
        className="w-90 max-w-[calc(100vw-1rem)] rounded-xl p-4"
      >
        {/* Profile card: both rows lead to the user's own profile. */}
        {user && (
          <DropdownMenuGroup className="mb-4 rounded-lg p-1 shadow-md ring-1 ring-foreground/5">
            <DropdownMenuItem asChild className={ITEM}>
              <Link href={`/profile/${user.id}`}>
                <UserAvatar user={user} className="size-9" />
                <span className="text-[17px] font-semibold">
                  {displayNameOf(user)}
                </span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="mx-2 my-1" />
            <DropdownMenuItem
              asChild
              className="justify-center rounded-lg p-2 text-[15px] font-semibold text-primary focus:text-primary"
            >
              <Link href={`/profile/${user.id}`}>ดูโปรไฟล์ทั้งหมด</Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        )}

        <DropdownMenuGroup>
          <DropdownMenuItem className={ITEM}>
            <MenuRow
              icon={SettingsIcon}
              label="การตั้งค่าและความเป็นส่วนตัว"
              hasChevron
            />
          </DropdownMenuItem>
          <DropdownMenuItem className={ITEM}>
            <MenuRow
              icon={CircleHelpIcon}
              label="ความช่วยเหลือและการสนับสนุน"
              hasChevron
            />
          </DropdownMenuItem>
          <DropdownMenuItem className={ITEM}>
            <MenuRow
              icon={MoonIcon}
              label="การแสดงผลและการช่วยการเข้าถึง"
              hasChevron
            />
          </DropdownMenuItem>
          <DropdownMenuItem className={ITEM}>
            <MenuRow icon={MessageSquareWarningIcon} label="ส่งความคิดเห็น" />
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuGroup>
          <DropdownMenuItem
            className={ITEM}
            disabled={isLoggingOut}
            onSelect={handleLogout}
          >
            <MenuRow
              icon={LogOutIcon}
              label={isLoggingOut ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
            />
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
