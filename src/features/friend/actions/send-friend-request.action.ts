"use server";

import { sendFriendRequest } from "@/features/friend/api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "@/features/friend/actions/friend-action-result";

// input: { userId } of the user to send a friend request to.
export async function sendFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction("sendFriendRequestAction", input, sendFriendRequest);
}
