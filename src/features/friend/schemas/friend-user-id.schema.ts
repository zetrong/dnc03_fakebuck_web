import { z } from "zod";

// Input of the friend actions: the other user's id. The api checks it
// again (api/docs/api/friends/*.md); this only stops obvious junk.
export const friendUserIdSchema = z.object({
  userId: z.uuid("รหัสผู้ใช้ไม่ถูกต้อง"),
});

export type FriendUserIdInput = z.input<typeof friendUserIdSchema>;
