import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ",
};

export default function LoginPage() {
  return (
    <Card className="w-full max-w-[396px] shadow-lg">
      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
