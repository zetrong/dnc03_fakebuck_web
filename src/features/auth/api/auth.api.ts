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
