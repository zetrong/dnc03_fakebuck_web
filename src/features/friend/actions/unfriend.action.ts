"use server";

import { unfriend } from "@/features/friend/api/friend.api";
import {
  type FriendActionResult,
  runFriendAction,
} from "@/features/friend/actions/friend-action-result";

// input: { userId } of the friend to remove.
export async function unfriendAction(
  input: unknown,
): Promise<FriendActionResult> {
  return runFriendAction("unfriendAction", input, unfriend);
}
