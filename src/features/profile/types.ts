// A user as other signed-in users see them (GET /users/:id → data).
// No email, unlike the signed-in user's own User. Dates stay ISO 8601
// strings; they are not parsed into Date.
export interface PublicUser {
  id: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: string;
}
