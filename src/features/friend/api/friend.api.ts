import "server-only";
import { api, type ApiSuccess } from "@/lib/api";
import type {
  FriendItem,
  FriendRequestItem,
  FriendshipStatus,
  FriendshipStatusResponse,
} from "@/features/friend/types";

// HTTP only: unwraps { data } and lets ApiError bubble up to the caller.
// userId is always the other user; ids are encoded so one from the URL
// can't reach another api path. Docs: api/docs/api/friends/*.md.

function auth(accessToken: string) {
  return { headers: { Authorization: `Bearer ${accessToken}` } };
}

function friendPath(path: string, userId: string): string {
  return `/friends/${path}/${encodeURIComponent(userId)}`;
}

// Rejects with CANNOT_FRIEND_SELF or USER_NOT_FOUND.
export async function getFriendshipStatus(
  userId: string,
  accessToken: string,
): Promise<FriendshipStatus> {
  const res = await api.get<ApiSuccess<FriendshipStatusResponse>>(
    friendPath("status", userId),
    auth(accessToken),
  );
  return res.data.data.status;
}

// Rejects with USER_NOT_FOUND, FRIEND_REQUEST_ALREADY_EXISTS (also when
// userId already asked us) or ALREADY_FRIENDS.
export async function sendFriendRequest(
  userId: string,
  accessToken: string,
): Promise<void> {
  await api.post(friendPath("requests", userId), undefined, auth(accessToken));
}

// Rejects with FRIEND_REQUEST_NOT_FOUND when we have no pending request
// to userId.
export async function cancelFriendRequest(
  userId: string,
  accessToken: string,
): Promise<void> {
  await api.delete(friendPath("requests", userId), auth(accessToken));
}

// Rejects with FRIEND_REQUEST_NOT_FOUND when userId has no pending
// request to us.
export async function acceptFriendRequest(
  userId: string,
  accessToken: string,
): Promise<void> {
  await api.post(
    `${friendPath("requests", userId)}/accept`,
    undefined,
    auth(accessToken),
  );
}

// Rejects with FRIEND_REQUEST_NOT_FOUND, as acceptFriendRequest.
export async function rejectFriendRequest(
  userId: string,
  accessToken: string,
): Promise<void> {
  await api.post(
    `${friendPath("requests", userId)}/reject`,
    undefined,
    auth(accessToken),
  );
}

// Rejects with FRIENDSHIP_NOT_FOUND unless we are friends.
export async function unfriend(
  userId: string,
  accessToken: string,
): Promise<void> {
  await api.delete(`/friends/${encodeURIComponent(userId)}`, auth(accessToken));
}

// Requests others sent us, newest first.
export async function getIncomingFriendRequests(
  accessToken: string,
): Promise<FriendRequestItem[]> {
  const res = await api.get<ApiSuccess<FriendRequestItem[]>>(
    "/friends/requests/incoming",
    auth(accessToken),
  );
  return res.data.data;
}

// Requests we sent, newest first.
export async function getOutgoingFriendRequests(
  accessToken: string,
): Promise<FriendRequestItem[]> {
  const res = await api.get<ApiSuccess<FriendRequestItem[]>>(
    "/friends/requests/outgoing",
    auth(accessToken),
  );
  return res.data.data;
}

// Anyone's friends, ours included, most recent first. Rejects with
// USER_NOT_FOUND.
export async function getFriends(
  userId: string,
  accessToken: string,
): Promise<FriendItem[]> {
  const res = await api.get<ApiSuccess<FriendItem[]>>(
    friendPath("of", userId),
    auth(accessToken),
  );
  return res.data.data;
}
