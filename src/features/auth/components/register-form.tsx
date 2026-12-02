"use client";

import { useLayoutEffect, useTransition } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  registerAction,
  type RegisterResult,
} from "@/features/auth/actions/register.action";
import {
  registerSchema,
  type RegisterValues,
} from "@/features/auth/schemas/register.schema";
import {
  DEFAULT_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/error-messages";

const FIELDS = ["email", "password", "confirmPassword"] as const;

export function RegisterForm() {
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  // With cacheComponents, Next hides this page in an <Activity> instead of
  // unmounting it when the user navigates away (e.g. after signing up).
  // The cleanup runs on hide: clear the fields, so the passwords don't
  // linger in the hidden DOM, and any stale error.
  useLayoutEffect(() => () => reset(), [reset]);

  function onSubmit(values: RegisterValues) {
    // isPending stays true until the whole async callback finishes.
    startTransition(async () => {
      let result: RegisterResult;
      try {
        result = await registerAction(values);
      } catch (e) {
        // On success registerAction redirects, which reaches us as a thrown
        // NEXT_REDIRECT: hand it back to Next instead of treating it as a
        // failure.
        unstable_rethrow(e);
        // Otherwise registerAction never throws, so this is the request to the Next
        // server itself failing (server down, offline, ...). Catch it here so
        // it shows in the form instead of bubbling to the error boundary.
        console.error(e);
        setError("root", {
          // fetch rejects with TypeError when the request never got a response.
          message:
            e instanceof TypeError
              ? NETWORK_ERROR_MESSAGE
              : DEFAULT_ERROR_MESSAGE,
        });
        return;
      }

      if (result.fieldErrors) {
        for (const field of FIELDS) {
          const message = result.fieldErrors[field];
          if (message) setError(field, { message });
        }
        return;
      }

      setError("root", {
        message: result.formError ?? DEFAULT_ERROR_MESSAGE,
      });
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-4">
        {errors.root?.message && (
          <Alert
            variant="destructive"
            className="border-destructive/50 bg-destructive/5"
          >
            <CircleAlertIcon />
            <AlertDescription>{errors.root.message}</AlertDescription>
          </Alert>
        )}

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
