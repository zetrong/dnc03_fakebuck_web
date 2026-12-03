"use server";

import { cancelFriendRequest } from "@/features/friend/api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "@/features/friend/actions/friend-action-result";

// input: { userId } of the user we sent the request to.
export async function cancelFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction(
    "cancelFriendRequestAction",
    input,
    cancelFriendRequest,
  );
}
