import "server-only";
import { api, type ApiSuccess } from "@/lib/api";
import type { AuthTokens, User } from "@/features/auth/types";

// HTTP only: unwraps { data } and lets AxiosError bubble up to the caller.

export interface RegisterUserBody {
  email: string;
  password: string;
}

export async function registerUser(body: RegisterUserBody): Promise<User> {
  const res = await api.post<ApiSuccess<User>>("/auth/register", body);
  return res.data.data;
}

export interface LoginUserBody {
  email: string;
  password: string;
}

export async function loginUser(body: LoginUserBody): Promise<AuthTokens> {
  const res = await api.post<ApiSuccess<AuthTokens>>("/auth/login", body);
  return res.data.data;
}

export interface RefreshTokensBody {
  refreshToken: string;
}

// Spends the refresh token: on success it is revoked and a new pair comes back.
export async function refreshTokens(
  body: RefreshTokensBody,
): Promise<AuthTokens> {
  const res = await api.post<ApiSuccess<AuthTokens>>("/auth/refresh", body);
  return res.data.data;
}

// The signed-in user. Rejects with INVALID_ACCESS_TOKEN (401) when the
// token is missing, expired or its user no longer exists.
export async function getMe(accessToken: string): Promise<User> {
  const res = await api.get<ApiSuccess<User>>("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return res.data.data;
}

export interface LogoutUserBody {
  refreshToken: string;
}

// 204 with no body, even when the token is already unusable.
export async function logoutUser(body: LogoutUserBody): Promise<void> {
  await api.post("/auth/logout", body);
}
