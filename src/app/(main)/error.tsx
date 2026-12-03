"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// Unexpected errors in any page under the header, e.g. the api failing
// while a profile loads. The header stays usable around it.
export default function MainError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Server errors arrive with only a digest here; the details are in
    // the Next server's log.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-[500px] flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-xl font-bold">เกิดข้อผิดพลาด</h1>
      <p className="text-[17px] text-muted-foreground">
        ไม่สามารถโหลดหน้านี้ได้ในขณะนี้ ลองใหม่อีกครั้ง
      </p>
      <div className="mt-2 flex gap-2">
        <Button onClick={() => retry()}>ลองใหม่</Button>
        <Button asChild variant="secondary">
          <Link href="/">ไปที่หน้าหลัก</Link>
        </Button>
      </div>
    </div>
  );
}
