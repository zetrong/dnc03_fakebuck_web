"use server";

import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";
import { loginUser } from "@/features/auth/api/auth.api";
import { setSession } from "@/features/auth/session";
import type { AuthTokens } from "@/features/auth/types";
import { ApiError } from "@/lib/api";
import {
  DEFAULT_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/error-messages";
import {
  loginSchema,
  type LoginInput,
} from "@/features/auth/schemas/login.schema";

// One message per field, keyed by the form's field names.
export type LoginFieldErrors = Partial<Record<keyof LoginInput, string>>;

// Only failures are returned: on success the action redirects to /.
// A failure carries fieldErrors (shown under inputs) or formError (shown
// above the form), each already in the message the user should read.
export type LoginResult = {
  ok: false;
  code: string;
  fieldErrors?: LoginFieldErrors;
  formError?: string;
};

const FORM_ERROR_MESSAGES: Record<string, string> = {
  // The api answers the same for an unknown email and a wrong password,
  // so the message must not say which one was wrong.
  INVALID_CREDENTIALS: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  NETWORK_ERROR: NETWORK_ERROR_MESSAGE,
};

function formError(code: string): LoginResult {
  return {
    ok: false,
    code,
    formError: FORM_ERROR_MESSAGES[code] ?? DEFAULT_ERROR_MESSAGE,
  };
}

export async function loginAction(input: LoginInput): Promise<LoginResult> {
  // Server Actions can be called with any payload via a direct POST,
  // so validate again here instead of trusting the client.
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: {
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      },
    };
  }

  let tokens: AuthTokens;
  try {
    tokens = await loginUser(parsed.data);
  } catch (e) {
    return toLoginError(e);
  }

  await setSession(tokens);

  // Outside the try: redirect() works by throwing, so a catch would swallow it.
  // replace: Back from / should not return to the submitted login form.
  redirect("/", RedirectType.replace);
}

// Turns whatever loginUser threw into a LoginResult (never throws).
function toLoginError(e: unknown): LoginResult {
  if (!(e instanceof ApiError)) {
    console.error("loginAction: unexpected error", e);
    return formError("UNKNOWN_ERROR");
  }

  if (e.code === "INVALID_RESPONSE") {
    // Usually a wrong API_URL or a proxy page; worth seeing in server logs.
    console.error("loginAction:", e.message);
  }

  if (e.code === "VALIDATION_ERROR") {
    // Only reachable if this schema and the api's rules drift apart,
    // so the api's (English) message is shown as-is.
    const fieldErrors: LoginFieldErrors = {};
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
