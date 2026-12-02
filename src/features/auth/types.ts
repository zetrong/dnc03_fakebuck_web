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

// Token pair as returned by the api (POST /auth/login → data).
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  // Access token lifetime in seconds, counted from when it was received.
  expiresIn: number;
}
