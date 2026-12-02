"use client";

import { useTransition } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { registerAction } from "@/features/auth/actions/register.action";
import {
  registerSchema,
  type RegisterValues,
} from "@/features/auth/schemas/register.schema";

const FIELDS = ["email", "password", "confirmPassword"] as const;

export function RegisterForm() {
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  function onSubmit(values: RegisterValues) {
    // isPending stays true until the whole async callback finishes.
    startTransition(async () => {
      const result = await registerAction(values);

      if (result.ok) {
        // TODO: decide what happens after sign-up (redirect to /login?)
        console.log(result);
        return;
      }

      if (result.fieldErrors) {
        for (const field of FIELDS) {
          const message = result.fieldErrors[field];
          if (message) setError(field, { message });
        }
        return;
      }

      setError("root", { message: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง" });
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">อีเมล</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            className="h-11 text-base"
            {...register("email")}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">รหัสผ่านใหม่</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            className="h-11 text-base"
            {...register("password", {
              // Re-check "passwords match" when the password changes after confirm was filled.
              onChange: () => {
                if (getValues("confirmPassword")) trigger("confirmPassword");
              },
            })}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.confirmPassword}>
          <FieldLabel htmlFor="confirmPassword">ยืนยันรหัสผ่าน</FieldLabel>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            className="h-11 text-base"
            {...register("confirmPassword")}
          />
          <FieldError>{errors.confirmPassword?.message}</FieldError>
        </Field>

        <FieldDescription className="text-xs">
          เมื่อคลิก &quot;สมัครใช้งาน&quot; แสดงว่าคุณยอมรับข้อกำหนดและนโยบายของเรา
        </FieldDescription>

        <FieldError className="text-center">{errors.root?.message}</FieldError>

        <div className="flex flex-col items-center gap-4">
          <Button
            type="submit"
            disabled={isPending}
            className="h-10 w-48 bg-success text-lg font-bold text-white hover:bg-success/90"
          >
            {isPending ? "กำลังสมัคร..." : "สมัครใช้งาน"}
          </Button>
          <Link href="/login" className="text-sm text-primary hover:underline">
            มีบัญชีอยู่แล้วใช่หรือไม่?
          </Link>
        </div>
      </FieldGroup>
    </form>
  );
}
