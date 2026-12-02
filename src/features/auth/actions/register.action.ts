"use server";

import type { ApiErrorDetail } from "@/lib/api";
import {
  registerSchema,
  type RegisterInput,
} from "@/features/auth/schemas/register.schema";

export type RegisterResult =
  { ok: true } | { ok: false; code: string; details?: ApiErrorDetail[] };

export async function registerAction(
  input: RegisterInput,
): Promise<RegisterResult> {
  // Server Actions can be called with any payload via a direct POST,
  // so validate again here instead of trusting the client.
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      // Same shape as the api's VALIDATION_ERROR details, so the form
      // handles both the same way.
      details: parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        code: issue.code,
        message: issue.message,
      })),
    };
  }

  // TODO: call the api layer (features/auth/api) with parsed.data
  return { ok: true };
}
