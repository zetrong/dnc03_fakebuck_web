import { z } from "zod";

// Rules mirror POST /auth/register (api/docs/api/auth/register.md).
const registerFields = z.object({
  email: z
    .string()
    .trim()
    .min(1, "กรุณากรอกอีเมล")
    .max(254, "อีเมลต้องยาวไม่เกิน 254 ตัวอักษร")
    .pipe(z.email("รูปแบบอีเมลไม่ถูกต้อง")),
  password: z
    .string()
    .min(1, "กรุณากรอกรหัสผ่าน")
    .min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร")
    .max(72, "รหัสผ่านต้องยาวไม่เกิน 72 ตัวอักษร")
    .regex(/^[A-Za-z0-9*_!]+$/, "รหัสผ่านใช้ได้เฉพาะ A-Z, a-z, 0-9 และ * _ !"),
  confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่าน"),
});

export const registerSchema = registerFields.refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "รหัสผ่านไม่ตรงกัน",
    path: ["confirmPassword"],
    // Check the match even while other fields (e.g. email) are still invalid.
    when: (payload) =>
      registerFields
        .pick({ password: true, confirmPassword: true })
        .safeParse(payload.value).success,
  },
);

export type RegisterInput = z.input<typeof registerSchema>;
export type RegisterValues = z.output<typeof registerSchema>;
