"use client";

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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

// The avatar button at the far right of the header and its account menu,
// laid out like Facebook's.
export function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label="บัญชีของคุณ"
          className="size-10 rounded-full p-0"
        >
          <Avatar className="size-10">
            <AvatarFallback>
              <UserIcon />
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        // 360px like Facebook, but never wider than a phone screen.
        className="w-90 max-w-[calc(100vw-1rem)] rounded-xl p-4"
      >
        {/* Profile card. Shows the real name once the header loads the
            signed-in user from GET /auth/me. */}
        <DropdownMenuGroup className="mb-4 rounded-lg p-1 shadow-md ring-1 ring-foreground/5">
          <DropdownMenuItem className={ITEM}>
            <Avatar className="size-9">
              <AvatarFallback>
                <UserIcon />
              </AvatarFallback>
            </Avatar>
            <span className="text-[17px] font-semibold">โปรไฟล์ของคุณ</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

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
          {/* Not wired yet: logoutAction comes in the next step. */}
          <DropdownMenuItem className={ITEM}>
            <MenuRow icon={LogOutIcon} label="ออกจากระบบ" />
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
