"use server";

import { z } from "zod";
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

  // TODO: call the api layer (features/auth/api) with parsed.data
  return { ok: true };
}
