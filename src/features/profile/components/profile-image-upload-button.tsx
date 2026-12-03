"use client";

import { CameraIcon } from "lucide-react";
import { unstable_rethrow, useRouter } from "next/navigation";
import { type ChangeEvent, useRef, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  uploadImageAction,
  type UploadImageResult,
} from "@/features/profile/actions/upload-image.action";
import {
  type ImageKind,
  IMAGE_MIME_TYPES,
  uploadImageSchema,
} from "@/features/profile/schemas/upload-image.schema";
import {
  DEFAULT_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/error-messages";
import { cn } from "@/lib/utils";

const LABELS: Record<ImageKind, string> = {
  profile: "เปลี่ยนรูปโปรไฟล์",
  cover: "แก้ไขรูปหน้าปก",
};

type ProfileImageUploadButtonProps = {
  kind: ImageKind;
  className?: string;
};

// Camera button that uploads as soon as a file is picked, then refreshes
// the page so the profile and the header show the new image. Round and
// icon-only for the profile picture; with a label (from sm up) for the
// cover. Failures show as a toast: there is no form to put an Alert in.
export function ProfileImageUploadButton({
  kind,
  className,
}: ProfileImageUploadButtonProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const image = e.target.files?.[0];
    // Cleared so that picking the same file again still fires change.
    e.target.value = "";
    if (!image) return; // The picker was cancelled.

    // Catches a wrong type or size before sending up to 5 MB for nothing.
    const parsed = uploadImageSchema.safeParse({ kind, image });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    const formData = new FormData();
    formData.append("kind", kind);
    formData.append("image", image);

    // isPending stays true through the refresh, until the new image is in.
    startTransition(async () => {
      let result: UploadImageResult;
      try {
        result = await uploadImageAction(formData);
      } catch (e) {
        unstable_rethrow(e);
        // uploadImageAction never throws, so the request to the Next server
        // itself failed (server down, offline, body over the limit, ...).
        console.error(e);
        toast.error(
          e instanceof TypeError
            ? NETWORK_ERROR_MESSAGE
            : DEFAULT_ERROR_MESSAGE,
        );
        return;
      }

      if (!result.ok) {
        toast.error(
          result.fieldErrors?.image ??
            result.formError ??
            DEFAULT_ERROR_MESSAGE,
        );
        return;
      }

      router.refresh();
    });
  }

  const isCover = kind === "cover";

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size={isCover ? "lg" : "icon-lg"}
        className={cn(!isCover && "rounded-full", className)}
        disabled={isPending}
        aria-label={LABELS[kind]}
        title={LABELS[kind]}
        onClick={() => inputRef.current?.click()}
      >
        {isPending ? (
          <Spinner data-icon="inline-start" aria-label="กำลังอัปโหลด" />
        ) : (
          <CameraIcon data-icon="inline-start" />
        )}
        {isCover && <span className="hidden sm:inline">{LABELS.cover}</span>}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_MIME_TYPES.join(",")}
        hidden
        onChange={handleChange}
      />
    </>
  );
}
