import { z } from "zod";

// Rules from api/docs/api/users/update-{profile,cover}-image.md. The api
// checks the file's content; File.type here is only what the browser
// guessed from the name, so this is a first line of defence.
export const IMAGE_MAX_SIZE_BYTES = 5 * 1024 * 1024;
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Shared with uploadImageAction, which shows the same text when the api
// rejects a file that got past this schema.
export const IMAGE_REQUIRED_MESSAGE = "กรุณาเลือกรูป";
export const IMAGE_TOO_LARGE_MESSAGE = "รูปต้องมีขนาดไม่เกิน 5 MB";
export const IMAGE_INVALID_TYPE_MESSAGE = "รองรับเฉพาะไฟล์ JPEG, PNG หรือ WebP";

export const uploadImageSchema = z.object({
  kind: z.enum(["profile", "cover"]),
  image: z
    .file(IMAGE_REQUIRED_MESSAGE)
    .max(IMAGE_MAX_SIZE_BYTES, IMAGE_TOO_LARGE_MESSAGE)
    .mime(IMAGE_MIME_TYPES, IMAGE_INVALID_TYPE_MESSAGE),
});

export type UploadImageInput = z.input<typeof uploadImageSchema>;
export type ImageKind = UploadImageInput["kind"];
