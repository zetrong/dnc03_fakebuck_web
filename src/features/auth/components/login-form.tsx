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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  loginAction,
  type LoginResult,
} from "@/features/auth/actions/login.action";
import {
  loginSchema,
  type LoginValues,
} from "@/features/auth/schemas/login.schema";
import {
  DEFAULT_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/error-messages";

const FIELDS = ["email", "password"] as const;

export function LoginForm() {
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  // With cacheComponents, Next hides this page in an <Activity> instead of
  // unmounting it when the user navigates away (e.g. after logging in).
  // The cleanup runs on hide: clear the fields, so the password doesn't
  // linger in the hidden DOM, and any stale error.
  useLayoutEffect(() => () => reset(), [reset]);

  function onSubmit(values: LoginValues) {
    // isPending stays true until the whole async callback finishes.
    startTransition(async () => {
      let result: LoginResult;
      try {
        result = await loginAction(values);
      } catch (e) {
        // On success loginAction redirects, which reaches us as a thrown
        // NEXT_REDIRECT: hand it back to Next instead of treating it as a
        // failure.
        unstable_rethrow(e);
        // Otherwise loginAction never throws, so this is the request to the Next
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
          <FieldLabel htmlFor="password">รหัสผ่าน</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            className="h-11 text-base"
            {...register("password")}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </Field>

        <Button
          type="submit"
          disabled={isPending}
          className="h-12 w-full text-lg font-bold"
        >
          {isPending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
        </Button>

        <Separator />

        <div className="flex justify-center">
          <Button
            asChild
            className="h-12 bg-success px-4 text-lg font-bold text-white hover:bg-success/90"
          >
            <Link href="/register">สร้างบัญชีใหม่</Link>
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
