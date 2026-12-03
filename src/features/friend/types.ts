// Types of the api's /friends responses (api/docs/api/friends/*.md).
// Dates are ISO strings, as everywhere in the web.

/** How the signed-in user relates to another user, seen from their side. */
export type FriendshipStatus =
  "NONE" | "OUTGOING_REQUEST" | "INCOMING_REQUEST" | "FRIENDS";

export interface FriendshipStatusResponse {
  userId: string;
  status: FriendshipStatus;
}

/** The other user in a list: enough for a name and a picture. No email. */
export interface UserSummary {
  id: string;
  displayName: string | null;
  profileImageUrl: string | null;
}

/** A pending request; user is the other side of it. */
export interface FriendRequestItem {
  user: UserSummary;
  requestedAt: string;
}

export interface FriendItem {
  user: UserSummary;
  friendsSince: string;
}
