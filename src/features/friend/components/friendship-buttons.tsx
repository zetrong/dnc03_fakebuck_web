"use client";

import {
  ChevronDownIcon,
  type LucideIcon,
  UserCheckIcon,
  UserMinusIcon,
  UserPlusIcon,
  UserXIcon,
} from "lucide-react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { acceptFriendRequestAction } from "@/features/friend/actions/accept-friend-request.action";
import { cancelFriendRequestAction } from "@/features/friend/actions/cancel-friend-request.action";
import type { FriendActionResult } from "@/features/friend/actions/friend-action-result";
import { rejectFriendRequestAction } from "@/features/friend/actions/reject-friend-request.action";
import { sendFriendRequestAction } from "@/features/friend/actions/send-friend-request.action";
import { unfriendAction } from "@/features/friend/actions/unfriend.action";
import type { FriendshipStatus } from "@/features/friend/types";
import {
  DEFAULT_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/error-messages";
import { cn } from "@/lib/utils";

type FriendAction = "send" | "cancel" | "accept" | "reject" | "unfriend";

const ACTIONS: Record<
  FriendAction,
  (input: { userId: string }) => Promise<FriendActionResult>
> = {
  send: sendFriendRequestAction,
  cancel: cancelFriendRequestAction,
  accept: acceptFriendRequestAction,
  reject: rejectFriendRequestAction,
  unfriend: unfriendAction,
};

type FriendshipButtonsProps = {
  // The other user.
  userId: string;
  // Their display name, for the unfriend dialog.
  name: string;
  // How the signed-in user relates to them, which picks the buttons.
  status: FriendshipStatus;
  // One button per row, full width (cards); otherwise side by side.
  stacked?: boolean;
  className?: string;
};

// The friend buttons for one other user, on their profile and on the
// /friends cards. The status comes from the server: after every answer
// the page refreshes and the server sends the new one, even after a
// failure, since a 404/409 means the friendship changed meanwhile.
export function FriendshipButtons({
  userId,
  name,
  status,
  stacked = false,
  className,
}: FriendshipButtonsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // Which button was pressed, so only that one shows the spinner.
  const [pressed, setPressed] = useState<FriendAction | null>(null);
  const [confirmUnfriend, setConfirmUnfriend] = useState(false);

  function run(action: FriendAction) {
    setPressed(action);
    // isPending stays true through the refresh, until the new buttons are in.
    startTransition(async () => {
      let result: FriendActionResult;
      try {
        result = await ACTIONS[action]({ userId });
      } catch (e) {
        unstable_rethrow(e);
        // The actions never throw, so the request to the Next server
        // itself failed (server down, offline, ...).
        console.error(e);
        toast.error(
          e instanceof TypeError
            ? NETWORK_ERROR_MESSAGE
            : DEFAULT_ERROR_MESSAGE,
        );
        return;
      }

      if (!result.ok) {
        toast.error(result.formError);
      }
      router.refresh();
    });
  }

  // Spinner on the pressed button while its action runs.
  function icon(action: FriendAction, Icon?: LucideIcon) {
    if (isPending && pressed === action) {
      return <Spinner data-icon="inline-start" aria-label="กำลังดำเนินการ" />;
    }
    return Icon ? <Icon data-icon="inline-start" /> : null;
  }

  const wrapper = cn("flex gap-2", stacked && "flex-col", className);
  // Not flex-1 when stacked: in a column its flex-basis of 0 would
  // override the button's height.
  const button = stacked ? "w-full" : "flex-1";

  switch (status) {
    case "NONE":
      return (
        <div className={wrapper}>
          <Button
            className={button}
            disabled={isPending}
            onClick={() => run("send")}
          >
            {icon("send", UserPlusIcon)}
            เพิ่มเพื่อน
          </Button>
        </div>
      );

    case "OUTGOING_REQUEST":
      return (
        <div className={wrapper}>
          <Button
            variant="secondary"
            className={button}
            disabled={isPending}
            onClick={() => run("cancel")}
          >
            {icon("cancel", UserXIcon)}
            ยกเลิกคำขอ
          </Button>
        </div>
      );

    case "INCOMING_REQUEST":
      return (
        <div className={wrapper}>
          <Button
            className={button}
            disabled={isPending}
            onClick={() => run("accept")}
          >
            {icon("accept")}
            ยืนยัน
          </Button>
          <Button
            variant="secondary"
            className={button}
            disabled={isPending}
            onClick={() => run("reject")}
          >
            {icon("reject")}
            ลบคำขอ
          </Button>
        </div>
      );

    case "FRIENDS":
      return (
        <div className={wrapper}>
          {/* modal={false}: the menu opens a modal dialog, and two modal
              Radix layers can leave the page unclickable after closing. */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondary"
                className={button}
                disabled={isPending}
              >
                {icon("unfriend", UserCheckIcon)}
                เพื่อน
                <ChevronDownIcon data-icon="inline-end" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setConfirmUnfriend(true)}
              >
                <UserMinusIcon />
                เลิกเป็นเพื่อน
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Outside DropdownMenuContent: inside, it would close with the menu. */}
          <AlertDialog open={confirmUnfriend} onOpenChange={setConfirmUnfriend}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>เลิกเป็นเพื่อนกับ {name} ใช่ไหม</AlertDialogTitle>
                <AlertDialogDescription>
                  {name} จะไม่อยู่ในรายชื่อเพื่อนของคุณอีก
                  ถ้าต้องการเป็นเพื่อนกันใหม่ต้องส่งคำขออีกครั้ง
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => run("unfriend")}
                >
                  ยืนยัน
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      );
  }
}
