import type { User } from "@/features/auth/types";

// TEMPORARY: stands in for the signed-in user until the profile page loads
// it from GET /auth/me. Same shape as the api's User.
export const PLACEHOLDER_USER: User = {
  id: "00000000-0000-7000-8000-000000000000",
  email: "somchai@example.com",
  displayName: "สมชาย ใจดี",
  bio: "ชอบอ่านหนังสือ กาแฟ และการเดินทาง",
  profileImageUrl: null,
  coverImageUrl: null,
  createdAt: "2026-12-02T08:00:00.000Z",
  updatedAt: "2026-12-02T08:00:00.000Z",
};
