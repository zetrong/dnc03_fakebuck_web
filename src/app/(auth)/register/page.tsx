import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "สมัครใช้งาน",
};

export default function RegisterPage() {
  return (
    <Card className="w-full max-w-[432px] shadow-lg">
      <CardHeader className="border-b text-center">
        <CardTitle className="text-2xl font-bold">สร้างบัญชีใหม่</CardTitle>
        <CardDescription className="text-base">ง่ายและรวดเร็ว</CardDescription>
      </CardHeader>
      <CardContent>
        <RegisterForm />
      </CardContent>
    </Card>
  );
}
