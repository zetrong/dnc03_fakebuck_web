import "server-only";
import { clearAccessToken, getAccessToken } from "@/features/auth/session";
import { friendUserIdSchema } from "@/features/friend/schemas/friend-user-id.schema";
import { ApiError } from "@/lib/api";
import { NETWORK_ERROR_MESSAGE } from "@/lib/error-messages";

// Shared by the friend Server Actions. Not "use server" itself: it is not
// an action, and client components may only import its types.

// The buttons have no fields, so a failure is one message for a toast.
// The caller refreshes the page either way: most failures mean the
// friendship changed meanwhile (e.g. the other side cancelled first).
export type FriendActionResult =
  { ok: true } | { ok: false; code: string; formError: string };

const SESSION_EXPIRED_MESSAGE = "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่";
const FALLBACK_MESSAGE = "ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";

const FORM_ERROR_MESSAGES: Record<string, string> = {
  FRIEND_REQUEST_ALREADY_EXISTS: "มีคำขอเป็นเพื่อนระหว่างคุณสองคนอยู่แล้ว",
  ALREADY_FRIENDS: "คุณเป็นเพื่อนกันอยู่แล้ว",
  FRIEND_REQUEST_NOT_FOUND: "คำขอนี้ถูกยกเลิกหรือตอบไปแล้ว",
  FRIENDSHIP_NOT_FOUND: "คุณไม่ได้เป็นเพื่อนกันแล้ว",
  USER_NOT_FOUND: "ไม่พบผู้ใช้นี้",
  INVALID_ACCESS_TOKEN: SESSION_EXPIRED_MESSAGE,
  NETWORK_ERROR: NETWORK_ERROR_MESSAGE,
};

function failure(code: string): FriendActionResult {
  return {
    ok: false,
    code,
    formError: FORM_ERROR_MESSAGES[code] ?? FALLBACK_MESSAGE,
  };
}

/**
 * The body of every friend action: validate { userId }, read the access
 * token, call the api, and turn whatever it threw into a result (never
 * throws). actionName labels the server log.
 */
export async function runFriendAction(
  actionName: string,
  input: unknown,
  call: (userId: string, accessToken: string) => Promise<void>,
): Promise<FriendActionResult> {
  // Server Actions can be called with any payload via a direct POST.
  const parsed = friendUserIdSchema.safeParse(input);
  if (!parsed.success) {
    return failure("VALIDATION_ERROR");
  }

  const accessToken = await getAccessToken();
  if (!accessToken) {
    // proxy.ts couldn't refresh the session.
    return failure("INVALID_ACCESS_TOKEN");
  }

  try {
    await call(parsed.data.userId, accessToken);
  } catch (e) {
    return toFriendActionFailure(e, actionName);
  }
  return { ok: true };
}

// Logs only status and code: ApiError.cause holds the whole request.
async function toFriendActionFailure(
  e: unknown,
  actionName: string,
): Promise<FriendActionResult> {
  if (!(e instanceof ApiError)) {
    console.error(
      `${actionName}: unexpected error`,
      e instanceof Error ? e.name : typeof e,
    );
    return failure("UNKNOWN_ERROR");
  }

  if (e.code === "INVALID_ACCESS_TOKEN") {
    // The cookie is there but the api refused it. Dropping it lets
    // proxy.ts refresh on the caller's router.refresh(), or send the user
    // to /login when the refresh token is no good either.
    await clearAccessToken();
  } else if (!(e.code in FORM_ERROR_MESSAGES)) {
    console.error(`${actionName}:`, e.status, e.code);
  }

  return failure(e.code);
}
