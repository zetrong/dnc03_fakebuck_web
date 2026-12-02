import { z } from "zod";

// Shared by the register and login forms. Rules mirror the api's
// emailSchema (api/src/auth/dto/email.schema.ts).
export const emailSchema = z
  .string()
  .trim()
  .min(1, "กรุณากรอกอีเมล")
  .max(254, "อีเมลต้องยาวไม่เกิน 254 ตัวอักษร")
  .pipe(z.email("รูปแบบอีเมลไม่ถูกต้อง"));
