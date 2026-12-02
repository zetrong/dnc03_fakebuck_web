import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function RegisterForm() {
  return (
    <form>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="email">อีเมล</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="h-11 text-base"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">รหัสผ่านใหม่</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            className="h-11 text-base"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="confirmPassword">ยืนยันรหัสผ่าน</FieldLabel>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="h-11 text-base"
          />
        </Field>

        <FieldDescription className="text-xs">
          เมื่อคลิก &quot;สมัครใช้งาน&quot;
          แสดงว่าคุณยอมรับข้อกำหนดและนโยบายของเรา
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
