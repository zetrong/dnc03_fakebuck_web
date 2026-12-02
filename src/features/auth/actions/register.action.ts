"use server";

import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";
import { registerUser } from "@/features/auth/api/auth.api";
import { ApiError } from "@/lib/api";
import {
  DEFAULT_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/error-messages";
import {
  registerSchema,
  type RegisterInput,
} from "@/features/auth/schemas/register.schema";

// One message per field, keyed by the form's field names.
export type RegisterFieldErrors = Partial<Record<keyof RegisterInput, string>>;

// Only failures are returned: on success the action redirects to /login.
// A failure carries fieldErrors (shown under inputs) or formError (shown
// above the form), each already in the message the user should read.
export type RegisterResult = {
  ok: false;
  code: string;
  fieldErrors?: RegisterFieldErrors;
  formError?: string;
};

const FORM_ERROR_MESSAGES: Record<string, string> = {
  NETWORK_ERROR: NETWORK_ERROR_MESSAGE,
};

function formError(code: string): RegisterResult {
  return {
    ok: false,
    code,
    formError: FORM_ERROR_MESSAGES[code] ?? DEFAULT_ERROR_MESSAGE,
  };
}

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

  // Outside the try: redirect() works by throwing, so a catch would swallow it.
  // replace: Back from /login should not return to the submitted sign-up form.
  redirect("/login", RedirectType.replace);
}

// Turns whatever registerUser threw into a RegisterResult (never throws).
function toRegisterError(e: unknown): RegisterResult {
  if (!(e instanceof ApiError)) {
    console.error("registerAction: unexpected error", e);
    return formError("UNKNOWN_ERROR");
  }

  if (e.code === "INVALID_RESPONSE") {
    // Usually a wrong API_URL or a proxy page; worth seeing in server logs.
    console.error("registerAction:", e.message);
  }

  if (e.code === "EMAIL_ALREADY_REGISTERED") {
    return {
      ok: false,
      code: e.code,
      fieldErrors: { email: "อีเมลนี้มีบัญชีอยู่แล้ว" },
    };
  }

  if (e.code === "VALIDATION_ERROR") {
    // Only reachable if this schema and the api's rules drift apart,
    // so the api's (English) message is shown as-is.
    const fieldErrors: RegisterFieldErrors = {};
    for (const detail of e.details) {
      if (detail.field === "email" || detail.field === "password") {
        fieldErrors[detail.field] ??= detail.message;
      }
    }
    // Without a known field the form would show nothing, so fall through to formError.
    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, code: e.code, fieldErrors };
    }
  }

  return formError(e.code);
}
