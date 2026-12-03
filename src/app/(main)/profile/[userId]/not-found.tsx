import Link from "next/link";
import { Button } from "@/components/ui/button";

// Shown when UserProfile calls notFound(): no user has this id.
export default function UserProfileNotFound() {
  return (
    <div className="mx-auto flex max-w-[500px] flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-xl font-bold">ไม่พบโปรไฟล์นี้</h1>
      <p className="text-[17px] text-muted-foreground">
        ลิงก์อาจไม่ถูกต้อง หรือบัญชีนี้อาจถูกลบไปแล้ว
      </p>
      <Button asChild className="mt-2">
        <Link href="/">ไปที่หน้าหลัก</Link>
      </Button>
    </div>
  );
}
