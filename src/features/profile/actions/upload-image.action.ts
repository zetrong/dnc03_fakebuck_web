"use server";

import { z } from "zod";
import { getAccessToken } from "@/features/auth/session";
import {
  uploadCoverImage,
  uploadProfileImage,
} from "@/features/profile/api/profile.api";
import {
  IMAGE_INVALID_TYPE_MESSAGE,
  IMAGE_REQUIRED_MESSAGE,
  IMAGE_TOO_LARGE_MESSAGE,
  uploadImageSchema,
} from "@/features/profile/schemas/upload-image.schema";
import { ApiError } from "@/lib/api";
import {
  DEFAULT_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
} from "@/lib/error-messages";

export type UploadImageFieldErrors = { image?: string };

// No redirect on success: the caller refreshes the page to show the image.
export type UploadImageResult =
  | { ok: true }
  | {
      ok: false;
      code: string;
      fieldErrors?: UploadImageFieldErrors;
      formError?: string;
    };

const FORM_ERROR_MESSAGES: Record<string, string> = {
  INVALID_ACCESS_TOKEN: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่",
  IMAGE_UPLOAD_FAILED: "อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  NETWORK_ERROR: NETWORK_ERROR_MESSAGE,
};

// The api's details[].code for the "image" field, in the schema's words.
const IMAGE_DETAIL_MESSAGES: Record<string, string> = {
  required: IMAGE_REQUIRED_MESSAGE,
  invalid_file_type: IMAGE_INVALID_TYPE_MESSAGE,
};

function formError(code: string): UploadImageResult {
  return {
    ok: false,
    code,
    formError: FORM_ERROR_MESSAGES[code] ?? DEFAULT_ERROR_MESSAGE,
  };
}

function imageError(code: string, message: string): UploadImageResult {
  return { ok: false, code, fieldErrors: { image: message } };
}

// Takes FormData (fields "kind" and "image") because a File can't be
// passed inside a plain object argument.
export async function uploadImageAction(
  formData: FormData,
): Promise<UploadImageResult> {
  // Server Actions can be called with any payload via a direct POST,
  // so validate again here instead of trusting the client.
  const parsed = uploadImageSchema.safeParse({
    kind: formData.get("kind"),
    image: formData.get("image"),
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    if (fieldErrors.image) {
      return imageError("VALIDATION_ERROR", fieldErrors.image[0]);
    }
    // Only a bad "kind" is left, which no form of ours sends.
    return formError("VALIDATION_ERROR");
  }

  const accessToken = await getAccessToken();
  if (!accessToken) {
    // proxy.ts couldn't refresh the session.
    return formError("INVALID_ACCESS_TOKEN");
  }

  const { kind, image } = parsed.data;
  const upload = kind === "profile" ? uploadProfileImage : uploadCoverImage;
  try {
    await upload(image, accessToken);
  } catch (e) {
    return toUploadImageError(e);
  }

  return { ok: true };
}

// Turns whatever the upload threw into an UploadImageResult (never throws).
// Logs only status and code: ApiError.cause holds the whole request,
// file included.
function toUploadImageError(e: unknown): UploadImageResult {
  if (!(e instanceof ApiError)) {
    console.error(
      "uploadImageAction: unexpected error",
      e instanceof Error ? e.name : typeof e,
    );
    return formError("UNKNOWN_ERROR");
  }

  if (e.code === "INVALID_RESPONSE" || e.code === "IMAGE_UPLOAD_FAILED") {
    console.error("uploadImageAction:", e.status, e.code);
  }

  if (e.code === "PAYLOAD_TOO_LARGE") {
    return imageError(e.code, IMAGE_TOO_LARGE_MESSAGE);
  }

  if (e.code === "VALIDATION_ERROR") {
    // invalid_file_type is reachable: a renamed file passes the schema,
    // which only sees the browser's guess from the file name.
    const detail = e.details.find((d) => d.field === "image");
    if (detail) {
      return imageError(
        e.code,
        IMAGE_DETAIL_MESSAGES[detail.code] ?? DEFAULT_ERROR_MESSAGE,
      );
    }
  }

  return formError(e.code);
}
