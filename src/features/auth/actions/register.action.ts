"use server";

import { isAxiosError } from "axios";
import { z } from "zod";
import { registerUser } from "@/features/auth/api/auth.api";
import type { ApiErrorBody } from "@/lib/api";
import {
  registerSchema,
  type RegisterInput,
} from "@/features/auth/schemas/register.schema";

// One message per field, keyed by the form's field names.
export type RegisterFieldErrors = Partial<Record<keyof RegisterInput, string>>;

export type RegisterResult =
  { ok: true } | { ok: false; code: string; fieldErrors?: RegisterFieldErrors };

export async function registerAction(
  input: RegisterInput,
): Promise<RegisterResult> {
  // Server Actions can be called with any payload via a direct POST,
  // so validate again here instead of trusting the client.
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: {
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      },
    };
  }

  try {
    // confirmPassword is a form-only field; the api does not take it.
    await registerUser({
      email: parsed.data.email,
      password: parsed.data.password,
    });
  } catch (e) {
    return toRegisterError(e);
  }

  return { ok: true };
}

// Turns whatever registerUser threw into a RegisterResult (never throws).
function toRegisterError(e: unknown): RegisterResult {
  if (!isAxiosError<ApiErrorBody>(e)) {
    console.error("registerAction: unexpected error", e);
    return { ok: false, code: "UNKNOWN_ERROR" };
  }

  // No response: api is down, unreachable, or timed out.
  if (!e.response) {
    return { ok: false, code: "NETWORK_ERROR" };
  }

  const error = e.response.data?.error;
  if (!error) {
    console.error(
      "registerAction: response without error envelope",
      e.response.status,
    );
    return { ok: false, code: "UNKNOWN_ERROR" };
  }

  if (error.code === "EMAIL_ALREADY_REGISTERED") {
    return {
      ok: false,
      code: error.code,
      fieldErrors: { email: "อีเมลนี้มีบัญชีอยู่แล้ว" },
    };
  }

  if (error.code === "VALIDATION_ERROR") {
    // Only reachable if this schema and the api's rules drift apart,
    // so the api's (English) message is shown as-is.
    const fieldErrors: RegisterFieldErrors = {};
    for (const detail of error.details ?? []) {
      if (detail.field === "email" || detail.field === "password") {
        fieldErrors[detail.field] ??= detail.message;
      }
    }
    // Without a known field the form would show nothing, so fall through to root.
    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, code: error.code, fieldErrors };
    }
  }

  return { ok: false, code: error.code };
}
