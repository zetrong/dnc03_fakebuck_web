// User as returned by the api (POST /auth/register → data).
// Dates stay ISO 8601 strings; they are not parsed into Date.
export interface User {
  id: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
