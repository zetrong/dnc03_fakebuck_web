"use server";

import { acceptFriendRequest } from "@/features/friend/api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "@/features/friend/actions/friend-action-result";

// input: { userId } of the user who sent us the request.
export async function acceptFriendRequestAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction(
    "acceptFriendRequestAction",
    input,
    acceptFriendRequest,
  );
}
