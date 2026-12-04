# Plan: เพื่อน (ฝั่ง Web)

> **สถานะ:** เสร็จแล้ว (ขั้น 12–15) ดู [ผลการ implement](#ผลการ-implement-ฝั่ง-web)
>
> ส่วนของ API อยู่ใน repo api ที่ `docs/plans/friends.md` และ `docs/api/friends/*.md` (9 endpoint ใช้งานได้แล้ว)

## ที่มา

API ส่งคำขอ ยกเลิก ยอมรับ ปฏิเสธ เลิกเป็นเพื่อน ดูสถานะ และดูรายการได้แล้ว แต่ใน web ยังไม่มีปุ่มหรือหน้าไหนใช้

เป้าหมาย:

- บนโปรไฟล์คนอื่นมีปุ่มตามสถานะ: เพิ่มเพื่อน / ยกเลิกคำขอ / ยืนยัน + ลบคำขอ / เพื่อน (เมนูมี "เลิกเป็นเพื่อน" ที่ต้องยืนยันก่อน)
- หน้า `/friends` มีเมนูซ้ายและ 3 หน้า: คำขอเป็นเพื่อน, คำขอที่ส่งไป, เพื่อนทั้งหมด
- header มีแท็บ "เพื่อน"
- (ขั้น 15) หน้าโปรไฟล์ของทุกคนมีการ์ด "เพื่อน"

## การตัดสินใจ

| เรื่อง                      | เลือก                                                                                                                                                                                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| เส้นทางข้อมูล                | BFF เดิม: Client Component → Server Action → `features/friend/api` → NestJS                                                                                                                                                              |
| หลังกดปุ่ม                   | `router.refresh()` ทุกครั้งที่ action ตอบกลับ แม้จะล้มเหลว เพราะ 404/409 แปลว่าสถานะเปลี่ยนไปแล้ว (เช่นอีกฝ่ายยกเลิกไปก่อน) หน้าจะได้แสดงปุ่มที่ถูกต้อง                                                                                                          |
| แสดง error                | `toast.error` เพราะไม่ใช่ฟอร์ม (แบบเดียวกับปุ่มอัปโหลดรูป) ไม่มี toast ตอนสำเร็จ เพราะปุ่มเปลี่ยนเองให้เห็นอยู่แล้ว                                                                                                                                          |
| access token ใช้ไม่ได้ (401) | action ลบแค่ cookie `access_token` (`clearAccessToken()` ใหม่ใน `features/auth/session.ts`) แล้วตอบ `formError` เซสชันหมดอายุ จากนั้น `router.refresh()` ผ่าน proxy: refresh token ยังดี → ได้ token ใหม่และยังล็อกอินอยู่, ใช้ไม่ได้ → proxy ส่งไป `/login` |
| เลิกเป็นเพื่อน                | ปุ่ม "เพื่อน" เปิด `DropdownMenu` → "เลิกเป็นเพื่อน" → `AlertDialog` ยืนยัน                                                                                                                                                                        |
| ตอบคำขอบนโปรไฟล์           | 2 ปุ่ม "ยืนยัน" (primary) + "ลบคำขอ" (secondary)                                                                                                                                                                                            |
| หน้า `/friends`            | layout มีเมนูซ้าย + 3 route เนื้อหาเป็น grid การ์ดแบบ Facebook จอแคบเมนูเป็นแถวปุ่มแนวนอนด้านบน                                                                                                                                                     |
| ตัวเลขในเมนูซ้าย             | **ไม่ใส่** เพราะ layout ไม่ render ใหม่ตอนเปลี่ยนหน้า ตัวเลขจะค้าง และต้องยิง API 3 ครั้งทุกหน้า แต่ละหน้าบอกจำนวนในหัวข้อของตัวเองแทน                                                                                                                      |
| ปุ่มเดียวกันทุกที่               | การ์ดในหน้า `/friends` ใช้ component ปุ่มตัวเดียวกับหน้าโปรไฟล์ ส่งสถานะเข้าไปตามหน้า (incoming → `INCOMING_REQUEST`, sent → `OUTGOING_REQUEST`, list → `FRIENDS`)                                                                                   |
| แท็บ "เพื่อน" ใน header      | วางต่อจาก "หน้าหลัก" แบบ Facebook ใช้ `UserRoundIcon` (`UsersIcon` เป็นของแท็บ "กลุ่ม" อยู่แล้ว)                                                                                                                                                   |

## Wireframe

หน้าโปรไฟล์คนอื่น (ปุ่มอยู่แถวเดียวกับชื่อ ชิดขวาจาก md ขึ้นไป):

```
+--------------------------------------------------+
|                   [ รูปหน้าปก ]                    |
|  (รูป)  สมชาย                     [+ เพิ่มเพื่อน]     |
+--------------------------------------------------+
สถานะอื่น:  [ยกเลิกคำขอ]   |   [ยืนยัน] [ลบคำขอ]   |   [เพื่อน ▾] → เลิกเป็นเพื่อน → dialog
```

หน้า `/friends`:

```
+--------------+-----------------------------------+
| เพื่อน        | คำขอเป็นเพื่อน (2)                   |
|              | +--------+ +--------+             |
| >คำขอเป็นเพื่อน | | [ รูป ] | | [ รูป ] |             |
|  คำขอที่ส่งไป  | | สมชาย  | | สมหญิง |             |
|  เพื่อนทั้งหมด  | |[ยืนยัน] | |[ยืนยัน] |             |
|              | |[ลบคำขอ]| |[ลบคำขอ]|             |
+--------------+-----------------------------------+
```

## โครงสร้างโค้ด

### Types: `src/features/friend/types.ts`

- `FriendshipStatus = "NONE" | "OUTGOING_REQUEST" | "INCOMING_REQUEST" | "FRIENDS"`
- `UserSummary { id, displayName, profileImageUrl }`
- `FriendRequestItem { user: UserSummary; requestedAt: string }`, `FriendItem { user: UserSummary; friendsSince: string }` (วันที่เป็น `string` ตาม conventions)

### API functions: `src/features/friend/api/friend.api.ts`

`import "server-only"` ทุกตัวรับ `accessToken` เป็น argument สุดท้าย (ใส่ header `Authorization: Bearer` เอง ตาม conventions) unwrap `{ data }` และ `encodeURIComponent(userId)`:

| ฟังก์ชัน                                                                               | Endpoint                                      |
| ----------------------------------------------------------------------------------- | --------------------------------------------- |
| `getFriendshipStatus(userId, accessToken)` → `FriendshipStatus`                     | `GET /friends/status/:userId`                 |
| `sendFriendRequest(userId, accessToken)`                                            | `POST /friends/requests/:userId`              |
| `cancelFriendRequest(userId, accessToken)`                                          | `DELETE /friends/requests/:userId`            |
| `acceptFriendRequest(userId, accessToken)`                                          | `POST /friends/requests/:userId/accept`       |
| `rejectFriendRequest(userId, accessToken)`                                          | `POST /friends/requests/:userId/reject`       |
| `unfriend(userId, accessToken)`                                                     | `DELETE /friends/:userId`                     |
| `getIncomingFriendRequests(accessToken)` / `getOutgoingFriendRequests(accessToken)` | `GET /friends/requests/incoming` / `outgoing` |
| `getFriends(userId, accessToken)`                                                   | `GET /friends/of/:userId`                     |

### Schema: `src/features/friend/schemas/friend-user-id.schema.ts`

`z.object({ userId: z.uuid("รหัสผู้ใช้ไม่ถูกต้อง") })` ไว้ตรวจ input ของ action (API เป็นตัวจริง)

### Server Actions: `src/features/friend/actions/`

- หนึ่งไฟล์ต่อ action: `send-friend-request.action.ts`, `cancel-friend-request.action.ts`, `accept-friend-request.action.ts`, `reject-friend-request.action.ts`, `unfriend.action.ts`
- ทุกตัวรับ `input: unknown` → `safeParse` → `getAccessToken()` (ไม่มี → `formError` เซสชันหมดอายุ) → เรียก api → คืน `FriendActionResult`
- ส่วนที่ใช้ร่วมกันอยู่ใน `actions/friend-action-result.ts` (`import "server-only"` ไม่ใช่ `"use server"` เพราะไม่ใช่ action client component import ได้แค่ `import type`): type `FriendActionResult = { ok: true } | { ok: false; code: string; formError: string }` (ไม่มี `fieldErrors` เพราะไม่มี field ให้ผู้ใช้กรอก) และ `toFriendActionFailure(error, actionName)`
- map error:

| `error.code`                                        | `formError`                                            |
| --------------------------------------------------- | ------------------------------------------------------ |
| `FRIEND_REQUEST_ALREADY_EXISTS`                     | มีคำขอเป็นเพื่อนระหว่างคุณสองคนอยู่แล้ว                         |
| `ALREADY_FRIENDS`                                   | คุณเป็นเพื่อนกันอยู่แล้ว                                       |
| `FRIEND_REQUEST_NOT_FOUND`                          | คำขอนี้ถูกยกเลิกหรือตอบไปแล้ว                                |
| `FRIENDSHIP_NOT_FOUND`                              | คุณไม่ได้เป็นเพื่อนกันแล้ว                                     |
| `USER_NOT_FOUND`                                    | ไม่พบผู้ใช้นี้                                               |
| `INVALID_ACCESS_TOKEN`                              | `clearAccessToken()` แล้ว: เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่  |
| `NETWORK_ERROR`                                     | `NETWORK_ERROR_MESSAGE`                                |
| อื่นๆ (`VALIDATION_ERROR`, `CANNOT_FRIEND_SELF`, ...) | ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง (log แค่ status + code) |

### ปุ่มตามสถานะ: `src/features/friend/components/friendship-buttons.tsx`

- `"use client"` props `{ userId, name, status }` (`name` ใช้ในข้อความของ dialog)
- ปุ่มตามสถานะ (icon จาก lucide):
  - `NONE`: "เพิ่มเพื่อน" (`UserPlusIcon`, default)
  - `OUTGOING_REQUEST`: "ยกเลิกคำขอ" (`UserXIcon`, secondary)
  - `INCOMING_REQUEST`: "ยืนยัน" (default) + "ลบคำขอ" (secondary)
  - `FRIENDS`: "เพื่อน" (`UserCheckIcon`, secondary) เปิด `DropdownMenu` → "เลิกเป็นเพื่อน" → `AlertDialog` "เลิกเป็นเพื่อนกับ {name} ใช่ไหม" [ยกเลิก] [ยืนยัน]
- dialog เปิดด้วย state ของตัวเองและวางไว้นอก `DropdownMenuContent` (ถ้าวางไว้ในเมนู dialog จะปิดตามเมนู)
- `useTransition` ตัวเดียว ทุกปุ่ม `disabled` ระหว่างรอ และเก็บว่ากดปุ่มไหนอยู่ ปุ่มนั้นจึงแสดง `<Spinner data-icon="inline-start" aria-label="กำลังดำเนินการ" />`
- ผล action: ไม่สำเร็จ → `toast.error(formError)` จากนั้นทั้งสองกรณี `router.refresh()` ส่วน `catch` → `unstable_rethrow(e)` ก่อน แล้ว `toast.error` ด้วย `NETWORK_ERROR_MESSAGE` (`TypeError`) หรือ `DEFAULT_ERROR_MESSAGE` ไม่ต้อง refresh

### ปุ่มบนโปรไฟล์: `src/features/friend/components/friendship-actions.tsx`

- Server Component `FriendshipActions({ userId, name })` อ่าน token ด้วย `getAccessToken()` โหลดสถานะด้วย `getFriendshipStatus` แล้ว render `FriendshipButtons`
- error ตาม conventions ของการโหลดตอน render: ไม่มี token → `redirect("/login")`, error อื่น `throw` ให้ `app/(main)/error.tsx` (ไม่ redirect ไป `/login` ตอนที่ยังมี cookie เพราะ proxy จะเด้งกลับ `/`)
- `ProfileHeader` วาง `<Suspense fallback={<FriendshipActionsSkeleton />}>` ไว้ในแถวชื่อ (`md:ml-auto`) เฉพาะเมื่อ `!isOwner` ส่ง `user.id` (id ที่ API คืน) และ `displayNameOf(user)`
- โหลดใน Suspense ของตัวเอง เพราะต้องรู้ `isOwner` ก่อน (`UserProfile` รู้หลังได้ user และ current user) ถ้ารอใน `UserProfile` ทั้งหน้าจะรอเพิ่มอีกรอบ
- `ProfileSkeleton` ไม่ต้องแก้ เพราะไม่รู้ว่าเป็นเจ้าของหรือไม่ จอแคบปุ่มอยู่ใต้ชื่อ หน้าจึงขยับลงเล็กน้อยตอนปุ่มโหลดเสร็จ (ยอมรับได้)

### หน้า `/friends`

| ไฟล์                                                         | หน้าที่                                                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/(main)/friends/layout.tsx`                             | เมนูซ้าย + พื้นที่เนื้อหา (`md:grid-cols-[280px_1fr]`)                                                                                             |
| `app/(main)/friends/page.tsx`                               | คำขอเป็นเพื่อน (incoming) metadata title `"คำขอเป็นเพื่อน"` (หน้าอื่นไม่มี suffix)                                                                    |
| `app/(main)/friends/sent/page.tsx`                          | คำขอที่ส่งไป (outgoing) title `"คำขอที่ส่งไป"`                                                                                                   |
| `app/(main)/friends/list/page.tsx`                          | เพื่อนทั้งหมด (`getFriends(currentUser.id, accessToken)`) title `"เพื่อนทั้งหมด"`                                                                  |
| `features/friend/components/friends-nav.tsx`                | `"use client"` ลิงก์ 3 หน้า active ตาม `usePathname()` อยู่ใน Suspense + fallback ไม่มีตัว active (แบบ `HeaderNav`)                                |
| `features/friend/components/incoming-requests-view.tsx` ฯลฯ | Server Component โหลดรายการ จัดการ error แบบ `UserProfile` แล้ว render หัวข้อพร้อมจำนวน + grid หรือข้อความว่าง                                     |
| `features/friend/components/friend-card.tsx`                | การ์ด: รูปสี่เหลี่ยม (`UserPhoto`) + ชื่อลิงก์ไป `/profile/{id}` + `FriendshipButtons` เต็มความกว้าง                                                   |
| `features/friend/components/user-photo.tsx`                 | รูปสี่เหลี่ยมจัตุรัส `next/image` `unoptimized` (ไม่ต้องตั้ง `remotePatterns` เป็นครั้งแรกที่โปรเจกต์ใช้ `next/image`) ถ้าไม่มีรูปแสดง `UserIcon` บนพื้น `bg-muted` |
| `features/friend/components/friend-grid-skeleton.tsx`       | fallback ของแต่ละหน้า (`Skeleton`)                                                                                                           |

- grid: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2`
- ข้อความว่าง: "ยังไม่มีคำขอเป็นเพื่อน" / "ยังไม่มีคำขอที่ส่งไป" / "ยังไม่มีเพื่อน" (`text-muted-foreground`)
- ชื่อใช้ `displayNameOf()` จาก `features/profile/format.ts`
- `HeaderNav`: เพิ่ม `{ href: "/friends", label: "เพื่อน", icon: UserRoundIcon }` ต่อจาก "หน้าหลัก" ซึ่ง `isActive` เดิม (`pathname.startsWith(href)`) จับ `/friends/*` ได้อยู่แล้ว
- `/friends` อยู่ใต้ `(main)` proxy บังคับล็อกอินให้แล้ว ทุกส่วนที่อ่าน cookie ต้องอยู่ใน `<Suspense>` (cacheComponents)

### (ขั้น 15) การ์ด "เพื่อน" บนโปรไฟล์: `features/friend/components/profile-friends-card.tsx`

- Server Component `ProfileFriendsCard({ userId, isOwner })` โหลด `getFriends(userId, accessToken)` ใน Suspense ของตัวเอง
- `Card` หัวข้อ "เพื่อน" + "{n} คน" แล้ว grid 3 คอลัมน์ ไม่เกิน 9 คน (`UserPhoto` + ชื่อ ลิงก์ไปโปรไฟล์) ถ้าไม่มีเพื่อนแสดง "ยังไม่มีเพื่อน"
- เจ้าของเห็นลิงก์ "ดูเพื่อนทั้งหมด" → `/friends/list` (โปรไฟล์คนอื่นยังไม่มีหน้ารายการเต็ม)
- วางใต้ `ProfileIntro` ในคอลัมน์ซ้ายของ `UserProfile` และเพิ่ม skeleton การ์ดใน `ProfileSkeleton`

### Conventions

อัปเดต `docs/conventions.md` ในขั้นที่มีแนวทางใหม่ (แยก commit `docs:`):

- action ที่ไม่มี field คืน `{ ok: false; code; formError }` ไม่มี `fieldErrors`
- 401 ใน action: `clearAccessToken()` + `formError` แล้วให้ client `router.refresh()` เพื่อให้ proxy ต่ออายุหรือส่งไป `/login`
- refresh หลัง action ที่ล้มเหลวเพราะสถานะเปลี่ยน
- เปิด `AlertDialog` จาก `DropdownMenuItem` ด้วย state ที่อยู่นอกเมนู
- รูปจาก Cloudinary ด้วย `next/image` `unoptimized`
- โครงสร้างโฟลเดอร์ (`friends/` route, `features/friend/`)

## ลำดับการ implement

ทำทีละขั้น: บอกก่อนว่าจะแก้ไฟล์ไหน → ทำเฉพาะขั้นนั้น → ตรวจ (`pnpm format`, `pnpm lint`, `tsc`, `pnpm build`, curl หน้าด้วย cookie ของ test user แล้วลบทิ้ง) → ผู้ใช้ทดสอบ → commit → push เมื่อสั่ง

- [x] **12. types + api functions + schema + `clearAccessToken` + 5 actions** ยังไม่มี UI ตรวจด้วย tsc, lint, build
- [x] **13. ปุ่มเพื่อนบนโปรไฟล์** `shadcn add alert-dialog` (dry-run ก่อน, ตอบ no ถ้าถามทับไฟล์, แยก commit `chore:`) + `FriendshipButtons` + `FriendshipActions` + วางใน `ProfileHeader`
  - ทดสอบในเบราว์เซอร์ด้วย 2 บัญชี: ครบทั้ง 4 สถานะ, เลิกเป็นเพื่อนต้องผ่าน dialog, เปิดสองแท็บแล้วยกเลิกจากอีกแท็บ → กดในแท็บเก่าได้ toast และปุ่มเปลี่ยนตามจริง, โปรไฟล์ตัวเองไม่มีปุ่ม
- [x] **14. หน้า `/friends` + แท็บ "เพื่อน" ใน header** layout + เมนูซ้าย + 3 หน้า + การ์ด + skeleton
  - ทดสอบ: แต่ละหน้าเห็นรายการถูกทิศ เรียงใหม่สุดก่อน, กดปุ่มในการ์ดแล้วการ์ดหายหรือเปลี่ยน, เมนูและแท็บ header active ถูกหน้า, จอแคบเมนูอยู่ด้านบน
- [x] **15. การ์ด "เพื่อน" บนโปรไฟล์**
  - ทดสอบ: โปรไฟล์ตัวเองและคนอื่นเห็นเพื่อนชุดเดียวกับ API, ไม่เกิน 9 คน, ลิงก์ "ดูเพื่อนทั้งหมด" เฉพาะเจ้าของ

(เลขขั้นต่อจากฝั่ง API ซึ่งเป็นขั้น 1–11)

## ผลการ implement (ฝั่ง Web)

เสร็จวันที่ 2026-12-04 ทำทีละขั้นตาม plan

### Commits

| ขั้น   | Commit                           | เรื่อง                                                                      |
| ---- | -------------------------------- | ------------------------------------------------------------------------- |
| plan | `8260e39`                        | plan นี้                                                                    |
| 12   | `c599ef7`, `85021c6`             | types, api functions, schema, `clearAccessToken`, 5 actions + conventions |
| 13   | `728e100`                        | shadcn `alert-dialog`                                                     |
| 13   | `2215612`, `43f8327`             | ปุ่มเพื่อนบนโปรไฟล์ + conventions                                              |
| 14   | `0e4571c`, `e787d91`             | หน้า `/friends` 3 หน้า + แท็บ header + conventions                           |
| 15   | `feat: show friends on profiles` | การ์ด "เพื่อน" บนโปรไฟล์ + หัวข้อนี้                                              |

### ที่ได้

- `features/friend/`: `types.ts`, `api/friend.api.ts` (9 ฟังก์ชัน), `schemas/friend-user-id.schema.ts`, `actions/` (5 action ที่เรียก `runFriendAction` ใน `friend-action-result.ts`), `components/` (`FriendshipButtons`, `FriendshipActions`, `FriendsNav`, 3 view ของหน้า `/friends`, `FriendGrid`, `FriendCard`, `UserPhoto`, `FriendGridSkeleton`, `ProfileFriendsCard`)
- `app/(main)/friends/`: layout + `/friends`, `/friends/sent`, `/friends/list`
- `features/auth/session.ts`: `clearAccessToken()`
- `components/ui/alert-dialog.tsx` (shadcn), แท็บ "เพื่อน" ใน `HeaderNav`
- `docs/conventions.md`: Action ที่ไม่มี field, 401 ใน action, ปุ่มที่แสดงตามสถานะจาก server, Dialog ยืนยันจากเมนู, `next/image` กับรูป Cloudinary, route `friends/`

### ตัดสินใจระหว่าง implement

- 5 action ใช้ `runFriendAction(actionName, input, call)` ตัวเดียว (validate → อ่าน token → เรียก api → แปลง error) แทนให้แต่ละ action เรียก `toFriendActionFailure` เอง ไฟล์ action จึงเหลือบรรทัดเดียว
- api function ที่เป็นการเขียนคืน `void` เพราะ client `router.refresh()` เพื่อเอาสถานะใหม่จาก server อยู่แล้ว
- `DropdownMenu` ของปุ่ม "เพื่อน" ตั้ง `modal={false}` กันหน้ากดไม่ได้หลังปิด `AlertDialog`
- shadcn CLI จะเขียนทับ `button.tsx` ตอน `add alert-dialog` แต่ diff เป็นแค่ format หลัง `pnpm format` ไฟล์จึงเหมือนเดิม
- `FriendshipButtons` มี prop `stacked` (ใช้ในการ์ด) ให้ปุ่มเป็น `w-full` แทน `flex-1` เจอตอนทดสอบในเบราว์เซอร์ว่า `flex-1` ใน `flex-col` ทำให้ปุ่มเตี้ย
- การ์ดบน `/friends` ใช้สถานะของหน้านั้น (incoming / sent / list) ไม่โหลดสถานะทีละคน
- `ProfileFriendsCard` แสดงเพื่อนล่าสุด 9 คนจากรายการที่ API เรียงมาแล้ว (โหลดทั้งหมดเพราะ API ยังไม่มี pagination) และใช้ skeleton เดียวกันใน `ProfileSkeleton`

### ผลการทดสอบ

- ทุกขั้น: `pnpm format`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` ผ่าน
- curl ด้วย cookie ของผู้ใช้ทดสอบ (ลบทิ้งทุกครั้ง): ปุ่มบนโปรไฟล์ตรงทั้ง 4 สถานะและไม่มีบนโปรไฟล์ตัวเอง, หน้า `/friends` ทั้ง 3 หน้าเห็นรายการถูกทิศ เรียงใหม่สุดก่อน มีหัวข้อพร้อมจำนวน ข้อความว่าง และ title ถูก, การ์ดเพื่อนบนโปรไฟล์แสดง 9 จาก 10 คน ลิงก์ "ดูเพื่อนทั้งหมด" เฉพาะเจ้าของ และ "ยังไม่มีเพื่อน" เมื่อไม่มี
- ขั้น 13: ผู้ใช้ทดสอบในเบราว์เซอร์ด้วย 2 บัญชีผ่าน
- ขั้น 14–15: ทดสอบด้วย Claude in Chrome ที่ `http://friends-test.localhost:3000` (cookie แยกจาก session ของผู้ใช้ที่ `localhost`): ยืนยัน / ลบคำขอ / ยกเลิกคำขอ / เลิกเป็นเพื่อนผ่าน dialog แล้วการ์ดหาย, คำขอที่ถูกยกเลิกไปก่อนได้ toast "คำขอนี้ถูกยกเลิกหรือตอบไปแล้ว", ปิด dialog แล้วหน้ายังกดได้, เมนูซ้ายและแท็บ header active ถูกหน้า, จอแคบเมนูเป็นแถวด้านบน, รูปจาก Cloudinary แสดงได้, การ์ดเพื่อนบนโปรไฟล์และลิงก์ไป `/friends/list` ใช้ได้
- `127.0.0.1:3000` ใช้ทดสอบไม่ได้: dev server ของ Next บล็อก origin นี้ (ต้องตั้ง `allowedDevOrigins`) หน้าจึงไม่ hydrate ใช้ `*.localhost` แทน

### ข้อจำกัดที่รู้อยู่

- รายการทั้งหมดยังไม่มี pagination (การ์ดบนโปรไฟล์โหลดเพื่อนทั้งหมดแล้วแสดง 9 คน)
- ไม่มีตัวเลขจำนวนในเมนูซ้ายและแท็บ header (ตั้งใจ ดู [การตัดสินใจ](#การตัดสินใจ))
- โปรไฟล์คนอื่นยังไม่มีหน้ารายการเพื่อนเต็ม
- จอแคบ ปุ่มเพื่อนบนโปรไฟล์โหลดทีหลังชื่อ หน้าจึงขยับลงเล็กน้อย (ยอมรับไว้ใน plan)

## การทดสอบ

- `pnpm format`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` ผ่านทุกขั้น
- ในเบราว์เซอร์ใช้ 2 บัญชี (A, B) คนละ browser profile:
  1. A เปิดโปรไฟล์ B → เพิ่มเพื่อน → ปุ่มเป็น "ยกเลิกคำขอ"
  2. B เปิด `/friends` เห็น A → ยืนยัน → A อยู่ใน "เพื่อนทั้งหมด"
  3. A เปิดโปรไฟล์ B ปุ่มเป็น "เพื่อน" → เลิกเป็นเพื่อน → dialog → ยืนยัน → ปุ่มเป็น "เพิ่มเพื่อน"
  4. A ส่งใหม่ → B "ลบคำขอ" จากโปรไฟล์ A → ทั้งคู่กลับเป็น "เพิ่มเพื่อน"
  5. access token เสีย: แก้ค่า cookie `access_token` อย่างเดียวใน devtools แล้วกดปุ่ม → toast "เซสชันหมดอายุ" แล้วหน้าโหลดใหม่และยังล็อกอินอยู่ (proxy ต่ออายุให้) / แก้ทั้ง `access_token` และ `refresh_token` → ไป `/login`
