import "server-only";
import { api, type ApiSuccess } from "@/lib/api";
import type { User } from "@/features/auth/types";

// HTTP only: unwraps { data } and lets AxiosError bubble up to the caller.

export interface RegisterUserBody {
  email: string;
  password: string;
}

export async function registerUser(body: RegisterUserBody): Promise<User> {
  const res = await api.post<ApiSuccess<User>>("/auth/register", body);
  return res.data.data;
}
