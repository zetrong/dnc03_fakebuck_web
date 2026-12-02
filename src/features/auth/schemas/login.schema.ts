import { z } from "zod";
import { emailSchema } from "@/features/auth/schemas/email.schema";

// Rules mirror POST /auth/login (api/docs/api/auth/login.md).
// The password is only checked for presence: the api does not apply the
// sign-up rules here, so a password that breaks them just gets a 401.
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
});

export type LoginInput = z.input<typeof loginSchema>;
export type LoginValues = z.output<typeof loginSchema>;
