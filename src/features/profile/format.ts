import type { User } from "@/features/auth/types";

/**
 * The name to show: displayName, else the part of the email before "@".
 * Other users' profiles carry no email, so those fall back to a generic name.
 */
export function displayNameOf(
  user: Pick<User, "displayName"> & Partial<Pick<User, "email">>,
) {
  return user.displayName ?? user.email?.split("@")[0] ?? "ผู้ใช้ fakebuck";
}

// Thai month names with Gregorian years ("ธ.ค. 2026"); plain "th-TH"
// would give Buddhist years ("ธ.ค. 2569").
const joinedFormat = new Intl.DateTimeFormat("th-TH-u-ca-gregory", {
  month: "short",
  year: "numeric",
  timeZone: "Asia/Bangkok",
});

/** "เข้าร่วมเมื่อ ธ.ค. 2026" from an ISO 8601 date. */
export function formatJoined(createdAt: string) {
  return `เข้าร่วมเมื่อ ${joinedFormat.format(new Date(createdAt))}`;
}
