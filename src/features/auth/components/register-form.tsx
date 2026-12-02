"use client";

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
import {
  registerSchema,
  type RegisterValues,
} from "@/features/auth/schemas/register.schema";

export function RegisterForm() {
  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  function onSubmit(values: RegisterValues) {
    // TODO: call POST /auth/register
    console.log(values);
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

        <div className="flex flex-col items-center gap-4">
          <Button
            type="submit"
            className="h-10 w-48 bg-success text-lg font-bold text-white hover:bg-success/90"
          >
            สมัครใช้งาน
          </Button>
          <Link href="/login" className="text-sm text-primary hover:underline">
            มีบัญชีอยู่แล้วใช่หรือไม่?
          </Link>
        </div>
      </FieldGroup>
    </form>
  );
}
