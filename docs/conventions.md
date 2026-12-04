# Frontend conventions

ข้อตกลงในการเขียนโค้ดฝั่ง `web/` (Next.js) สรุปจากโค้ดที่มีอยู่ตอนนี้ ใช้ฟีเจอร์ `auth` (หน้าสมัครสมาชิก) เป็นตัวอย่างอ้างอิง ถ้าจะทำต่างจากนี้ให้ตกลงกันก่อนแล้วแก้เอกสารนี้ด้วย

## Stack

| เรื่อง             | ใช้อะไร                                                      |
| ---------------- | ----------------------------------------------------------- |
| Framework        | Next.js 16 (App Router, `src/`), React 19, TypeScript       |
| Styling          | Tailwind CSS 4 + shadcn/ui (base radix, style `radix-nova`) |
| Icons            | `lucide-react` (ใช้ชื่อที่ลงท้ายด้วย `Icon` เช่น `CircleAlertIcon`) |
| Form             | `react-hook-form` + `zod` 4 + `@hookform/resolvers`         |
| HTTP (ฝั่ง server) | `axios`                                                     |
| Package manager  | **pnpm** เท่านั้น ห้ามใช้ npm                                    |
| Font             | IBM Plex Sans Thai ผ่าน `next/font` (`--font-sans`)          |

Next 16 มี breaking changes เยอะ ก่อนเขียนโค้ดที่เกี่ยวกับ Next ให้อ่าน guide ใน `node_modules/next/dist/docs/` ก่อน (ดู `AGENTS.md`)

## คำสั่งที่ใช้บ่อย

```bash
pnpm dev                              # dev server ที่ :3000
pnpm format                           # prettier ทั้งโปรเจกต์
pnpm lint                             # eslint
pnpm exec tsc --noEmit                # type-check
pnpm add <pkg>                        # เพิ่ม dependency
pnpm dlx shadcn@latest add <name>     # เพิ่ม shadcn component
```

- shadcn CLI เขียนไฟล์แบบไม่มี semicolon ให้รัน `pnpm format` ทุกครั้งหลัง `shadcn add`
- ถ้าเผลอรัน `shadcn init` ซ้ำ มันจะเปลี่ยน font เป็น Geist ต้องแก้กลับเป็น IBM Plex Sans Thai
- อย่ารัน `next dev` ตัวที่สองในโฟลเดอร์เดียวกัน Next 16 จะไม่ยอม

## โครงสร้างโฟลเดอร์

```
src/
├── app/                      # routing เท่านั้น: layout, page, metadata
│   ├── (auth)/               # route group ของหน้า auth ใช้ layout ร่วมกัน
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (main)/               # route group ของหน้าหลังล็อกอิน มี header ด้านบน
│   │   ├── layout.tsx
│   │   ├── error.tsx         # error ที่ไม่คาดคิดของทุกหน้าใน (main) แสดงใต้ header
│   │   ├── page.tsx          # หน้า home (/)
│   │   ├── friends/          # หน้าเพื่อน: layout มีเมนูซ้าย (FriendsNav)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx      # /friends คำขอเป็นเพื่อน
│   │   │   ├── sent/page.tsx # /friends/sent คำขอที่ส่งไป
│   │   │   └── list/page.tsx # /friends/list เพื่อนทั้งหมด
│   │   └── profile/
│   │       ├── page.tsx      # /profile → redirect ไปโปรไฟล์ของตัวเอง
│   │       └── [userId]/     # หน้าโปรไฟล์ของทุกคน รวมถึงตัวเอง (/profile/:userId)
│   │           ├── page.tsx
│   │           └── not-found.tsx
│   ├── layout.tsx
│   └── globals.css           # theme tokens
├── components/
│   ├── ui/                   # ไฟล์จาก shadcn CLI ห้ามแก้มือ
│   ├── header/               # header แบบ Facebook ของ (main)
│   └── logo.tsx              # component กลางที่ใช้ข้ามฟีเจอร์
├── features/
│   └── <feature>/
│       ├── actions/          # Server Actions  (*.action.ts)
│       ├── api/              # เรียก api       (*.api.ts)
│       ├── components/       # UI ของฟีเจอร์
│       ├── schemas/          # zod schema      (*.schema.ts)
│       ├── session.ts        # (auth เท่านั้น) เขียน cookie ของ token
│       ├── current-user.ts   # (auth เท่านั้น) getCurrentUser() ผู้ใช้ที่ล็อกอินอยู่
│       ├── refresh-session.ts # (auth เท่านั้น) ต่ออายุ token ให้ proxy
│       └── types.ts          # type ของข้อมูลจาก api
├── lib/                      # ของกลาง: api client, utils, ข้อความ error
└── proxy.ts                  # ทำงานก่อนทุก request: ต่ออายุ token + route guard
```

- `app/` มีแค่ routing ส่วน `page.tsx` ประกอบหน้าจาก component ของ `features/` ไม่ใส่ logic ของฟอร์มหรือการเรียก api ไว้ในนี้
- โค้ดของฟีเจอร์ไหนอยู่ใน `features/<feature>/` ของฟีเจอร์นั้น ของที่ใช้ข้ามฟีเจอร์ค่อยย้ายไป `components/` หรือ `lib/`
- ฟีเจอร์ตอนนี้มี `auth` (login, register, logout, session) และ `profile` (หน้าโปรไฟล์: `api/profile.api.ts` เรียก `GET /users/:id` และอัปโหลดรูป `PUT /users/me/{profile,cover}-image`, `actions/upload-image.action.ts`, `schemas/upload-image.schema.ts`, `components/`, `types.ts` มี `PublicUser`, `format.ts` ฟังก์ชันจัดรูปแบบชื่อและวันที่) และ `friend` (เพื่อน: `api/friend.api.ts` เรียก `/friends/...`, `actions/` 5 action ที่ใช้ `runFriendAction` ร่วมกัน, `schemas/friend-user-id.schema.ts`, `types.ts`)
- งานที่ทำหลายขั้นมี plan อยู่ใน `docs/plans/` เช่น `docs/plans/profile-images.md`
- หน้าที่ทำ UI ก่อนต่อ api ใช้ข้อมูลตัวอย่างจากไฟล์ `features/<feature>/placeholder-*.ts` ที่ type ตรงกับ api (หน้าโปรไฟล์เคยใช้ `placeholder-user.ts`) component รับข้อมูลผ่าน props วันที่ต่อ api จะเปลี่ยนแค่ที่มาของข้อมูล แล้วลบไฟล์ placeholder ทิ้ง
- import ใช้ alias `@/` เสมอ เช่น `@/features/auth/...` ไม่ใช้ relative path ข้ามโฟลเดอร์

## การตั้งชื่อ

| อะไร            | รูปแบบ                                 | ตัวอย่าง                                                    |
| --------------- | ------------------------------------- | --------------------------------------------------------- |
| ไฟล์             | kebab-case                            | `register-form.tsx`                                       |
| ไฟล์ตามหน้าที่      | `<name>.<role>.ts`                    | `register.action.ts`, `auth.api.ts`, `register.schema.ts` |
| Component       | PascalCase, named export              | `export function RegisterForm()`                          |
| Page / Layout   | default export (Next บังคับ)            | `export default function RegisterPage()`                  |
| Server Action   | `<verb>Action`                        | `registerAction`                                          |
| ฟังก์ชันเรียก api   | ชื่อตามสิ่งที่ทำ ไม่ซ้ำกับชื่อใน react-hook-form | `registerUser` (ไม่ใช่ `register`)                          |
| Zod schema      | `<name>Schema`                        | `registerSchema`                                          |
| Type จาก schema | `<Name>Input` / `<Name>Values`        | `z.input` / `z.output` ของ schema                         |
| ผลลัพธ์ของ action | `<Name>Result`                        | `RegisterResult`                                          |

## UI และ styling

- **`components/ui/` ห้ามแก้มือ** ถ้าต้องการหน้าตาต่างไปให้ส่ง `className` ตรงที่ใช้ เช่น `<Button className="bg-success ...">`
- สีใช้ token ใน `globals.css` (เป็น oklch และมี hex เขียนเป็น comment) ไม่ hardcode สี ถ้าต้องการสีใหม่ให้เพิ่ม token เช่น `--success` (#42B72A) แล้วใช้ผ่าน `bg-success`
- รวม class ด้วย `cn()` จาก `@/lib/utils`
- ข้อความที่ผู้ใช้เห็นเป็นภาษาไทย ส่วน comment ในโค้ดและ commit message เป็นภาษาอังกฤษ
- ใน JSX ใช้ `&quot;` แทน `"` (eslint บังคับ)
- รูปจาก Cloudinary ที่เป็นรูปโดดๆ (การ์ด, grid) ใช้ `next/image` พร้อม `unoptimized` และ `sizes` เช่น `UserPhoto` (`features/friend/components/user-photo.tsx`) Cloudinary ส่งไฟล์เองอยู่แล้ว Next จึงไม่ต้อง proxy และไม่ต้องตั้ง `images.remotePatterns` ส่วน avatar ใช้ `AvatarImage` ของ shadcn และรูปหน้าปกเป็น CSS background

### Toast

- ใช้แสดงผลของ action ที่ไม่มีฟอร์มให้วาง `Alert` เช่น ปุ่มอัปโหลดรูปที่วางทับรูป (`ProfileImageUploadButton`) ถ้าเป็นฟอร์มให้ใช้ `fieldErrors` / `formError` ตามหัวข้อ [ฟอร์ม](#ฟอร์ม)
- เรียก `toast.error(message)` จาก `sonner` ใน client component ข้อความมาจาก `Result` ของ action หรือ `lib/error-messages.ts` เหมือนฟอร์ม
- `<Toaster />` (`components/ui/sonner.tsx`) วางไว้ใน root layout ครั้งเดียว ไม่ต้องวางซ้ำในหน้า
- ระหว่างรอ ปุ่มใช้ `disabled={isPending}` และแสดง `<Spinner />` (`components/ui/spinner.tsx`) พร้อม `aria-label` ภาษาไทย เพราะค่า default ของ shadcn เป็น `"Loading"`
- หลายปุ่มใช้ `useTransition` ตัวเดียว ให้เก็บว่ากดปุ่มไหน (`useState`) แล้วแสดง spinner เฉพาะปุ่มนั้น ส่วนทุกปุ่ม `disabled` ระหว่างรอ (ดู `FriendshipButtons`)

### ปุ่มที่แสดงตามสถานะจาก server

ตัวอย่างคือ `FriendshipButtons` (`features/friend/components/friendship-buttons.tsx`) ที่รับ `status` จาก Server Component แล้วเลือกปุ่ม

- หลัง action ตอบกลับให้ `router.refresh()` **ทุกครั้ง แม้จะล้มเหลว** เพราะ 404/409 ส่วนใหญ่แปลว่าสถานะเปลี่ยนไปแล้ว (เช่นอีกฝ่ายยกเลิกไปก่อน) server จะส่งสถานะใหม่มาให้ปุ่มถูกต้อง ไม่ต้องเก็บสถานะไว้ใน client
- ไม่ต้อง toast ตอนสำเร็จ ปุ่มที่เปลี่ยนไปบอกผลอยู่แล้ว ส่วนกรณี action throw (request ไปหา Next server ล้ม) toast แล้วไม่ต้อง refresh
- เรียก `router.refresh()` ใน transition เดียวกัน `isPending` จึงค้างไว้จนปุ่มใหม่มาถึง
- ปุ่มเรียงแนวตั้งเต็มความกว้าง (การ์ด) ใช้ `w-full` ไม่ใช่ `flex-1` เพราะใน `flex-col` ค่า `flex-basis: 0` ของ `flex-1` จะทับความสูงของปุ่ม (`h-8`) ปุ่มจะเตี้ยลง `FriendshipButtons` มี prop `stacked` สลับให้

### Dialog ยืนยันจากเมนู

- เปิด `AlertDialog` จาก `DropdownMenuItem` ด้วย state ของ component (`open` / `onOpenChange`) แล้ววาง `AlertDialog` ไว้**นอก** `DropdownMenuContent` ถ้าวางไว้ข้างในจะปิดตามเมนู
- ใส่ `modal={false}` ที่ `DropdownMenu` เพราะเมนูกับ dialog เป็น modal ของ Radix ทั้งคู่ ถ้าเปิดซ้อนกันอาจทำให้หน้ากดอะไรไม่ได้หลังปิด dialog
- action ที่ย้อนไม่ได้ (เช่นเลิกเป็นเพื่อน) ใช้ `AlertDialogAction variant="destructive"`

## ฟอร์ม

ใช้ฟอร์มสมัครสมาชิก (`features/auth/components/register-form.tsx`) เป็นแบบ

- **โครง:** ใช้ shadcn `FieldGroup` / `Field` / `FieldLabel` / `FieldError` ไม่ประกอบ `Label` กับ `div` เอง
- **validation:** ใช้ `zodResolver(schema)` กับ `mode: "onTouched"` และใส่ `defaultValues` ให้ครบทุกช่อง
- **schema:** กฎต้องตรงกับ api (ใส่ comment อ้างเอกสาร api ไว้) ข้อความ error เป็นภาษาไทย
  - field ที่กฎเหมือนกันหลายฟอร์มให้แยกเป็น `<field>.schema.ts` เช่น `emailSchema` ใน `features/auth/schemas/email.schema.ts`
  - แยกเฉพาะตอนที่กฎเหมือนกันจริง เช่น password ตอน login เช็คแค่ไม่ว่าง แต่ตอน register ตรวจกฎความแข็งแรง จึงไม่รวมกัน
- **ช่องที่ invalid:** ใส่ทั้ง `data-invalid` ที่ `Field` และ `aria-invalid` ที่ `Input`

```tsx
<Field data-invalid={!!errors.email}>
  <FieldLabel htmlFor="email">อีเมล</FieldLabel>
  <Input id="email" aria-invalid={!!errors.email} {...register("email")} />
  <FieldError>{errors.email?.message}</FieldError>
</Field>
```

- **pending state:** ใช้ `useTransition` ไม่ใช้ `isSubmitting` ของ react-hook-form
  - `onSubmit` เป็นฟังก์ชันธรรมดา (ไม่ async) แล้วเรียก action ใน `startTransition(async () => ...)`
  - ปุ่มใช้ `disabled={isPending}`
  - เพราะ `onSubmit` จบทันที ค่า `isSubmitting` และ `isSubmitSuccessful` ของ react-hook-form จึงใช้ไม่ได้
- **error ที่ได้จาก action:**
  - `fieldErrors` → `setError(field, ...)` แสดงใต้ช่องนั้น
  - `formError` → `setError("root", ...)` แสดงเป็น `<Alert variant="destructive">` บนสุดของฟอร์ม
- **action throw:** ครอบ `await action()` ด้วย try/catch ใน transition เสมอ action ออกแบบไว้ไม่ให้ throw แต่ request ไปหา Next server ยังล้มได้ (server ล่ม, เน็ตหลุด) ถ้าไม่ catch error จะเด้งไป error boundary
  - บรรทัดแรกของ `catch` ต้องเป็น `unstable_rethrow(e)` (จาก `next/navigation`) เพราะ action ที่เรียก `redirect()` ตอนสำเร็จจะทำให้ `await` ฝั่ง client throw `NEXT_REDIRECT` ออกมา ต้องส่งคืนให้ Next จัดการ ไม่อย่างนั้นจะกลายเป็น error ในฟอร์ม
  - `TypeError` → `NETWORK_ERROR_MESSAGE`
  - error อื่น → `DEFAULT_ERROR_MESSAGE`
- **ล้างฟอร์มตอนถูกซ่อน:** ฟอร์มที่มีรหัสผ่านหรือข้อมูลที่ไม่ควรค้าง ใส่ `useLayoutEffect(() => () => reset(), [reset])` เพราะโปรเจกต์เปิด `cacheComponents` ตอนออกจากหน้า Next จะซ่อนหน้าไว้ใน `<Activity>` แทนการ unmount ค่าในช่องกรอกและ error จึงยังค้างอยู่ใน DOM (ดู [Logout](#logout))

## การเรียก api

เบราว์เซอร์ไม่คุยกับ api ตรงๆ ทุก request ผ่าน Next server

```
Client component ──▶ Server Action ──▶ api layer ──▶ lib/api.ts (axios) ──▶ NestJS api
 (register-form)    (register.action)  (auth.api)
```

| ชั้น               | ไฟล์                   | ทำอะไร                                                          | ไม่ทำอะไร                          |
| ---------------- | --------------------- | --------------------------------------------------------------- | --------------------------------- |
| Client component | `components/*.tsx`    | เรียก action, แสดงผลและ error                                    | ไม่รู้จัก axios หรือ api               |
| Server Action    | `actions/*.action.ts` | validate ด้วย schema ซ้ำ, เรียก api layer, แปลง error เป็น `Result` | **ห้าม throw**                     |
| API layer        | `api/*.api.ts`        | HTTP อย่างเดียว คืน `res.data.data`                                | ไม่ try/catch ปล่อย `ApiError` ขึ้นไป |
| API client       | `lib/api.ts`          | axios instance, envelope types, `ApiError` + interceptor        | ไม่มี logic ของฟีเจอร์                |

### Server Action

- ขึ้นต้นไฟล์ด้วย `"use server"` และ export ได้แค่ async function กับ type ส่วนค่าคงที่ที่ client ต้องใช้ด้วยให้ไว้ใน `lib/` เช่น `lib/error-messages.ts`
- validate input ด้วย schema เดิมอีกรอบเสมอ เพราะใครก็ POST เข้า action ตรงๆ ได้
- ส่งไป api เฉพาะ field ที่ api รับ เช่น ไม่ส่ง `confirmPassword`
- คืน error เป็นค่า (`{ ok: false, ... }`) แทนการ throw ถ้าสำเร็จแล้วไม่ต้องเปลี่ยนหน้า ให้คืน `{ ok: true }` แล้วใช้ type เป็น union
- ถ้าสำเร็จแล้วต้องเปลี่ยนหน้า ให้ `redirect()` จาก action เลย แล้ว type ของผลลัพธ์มีแค่กรณี fail เช่น `registerAction` ที่ redirect ไป `/login` และ `loginAction` ที่ redirect ไป `/` (ทั้งคู่ใช้ `RedirectType.replace` กด Back แล้วไม่กลับไปฟอร์มที่ส่งไปแล้ว)

```ts
// Only failures are returned: on success the action redirects to /login.
type RegisterResult = {
  ok: false;
  code: string;
  fieldErrors?: RegisterFieldErrors;
  formError?: string;
};
```

- ข้อความใน `fieldErrors` / `formError` เป็นข้อความภาษาไทยที่พร้อมแสดงแล้ว ฟอร์มเอาไปแสดงอย่างเดียว ไม่ต้อง map เอง
- เรียก `redirect()` นอก try/catch เสมอ เพราะ `redirect()` ทำงานด้วยการ throw ถ้าอยู่ใน try จะถูก catch กลืนไป

#### Action ที่รับไฟล์

ตัวอย่างคือ `uploadImageAction` (`features/profile/actions/upload-image.action.ts`)

- รับ `FormData` เป็น argument เดียว แล้วประกอบ object จาก `formData.get(...)` ไป `safeParse` กับ schema ที่ใช้ `z.file()` (ส่ง `File` ไปใน object ธรรมดาไม่ได้)
- `z.file().mime()` เช็คได้แค่ `File.type` ที่เบราว์เซอร์เดาจากชื่อไฟล์ api ตรวจจากเนื้อไฟล์ จึงต้อง map error ชนิดไฟล์ที่ api ตอบกลับเป็นข้อความไทยด้วย
- ขนาด body ของ Server Action ตั้งไว้ที่ `experimental.serverActions.bodySizeLimit: "6mb"` ใน `next.config.ts` (รูปไม่เกิน 5 MB + overhead ของ multipart) ถ้าจะรับไฟล์ใหญ่กว่านี้ต้องแก้ค่านี้ ส่วน proxy buffer body ได้ 10 MB (`proxyClientMaxBodySize`)
- ห้าม log `ApiError` ทั้งก้อน เพราะ `cause` มี request รวมไฟล์อยู่ ให้ log แค่ `status` กับ `code`

#### Action ที่ไม่มี field (ปุ่ม)

ตัวอย่างคือ action ของเพื่อนใน `features/friend/actions/` ที่ใช้กับปุ่ม ไม่ใช่ฟอร์ม

- ผลลัพธ์ไม่มี `fieldErrors`: `{ ok: true } | { ok: false; code: string; formError: string }` แสดง `formError` เป็น toast (ดู [Toast](#toast))
- action หลายตัวที่ทำงานเหมือนกันใช้ helper ร่วมกันในไฟล์ `import "server-only"` (ไม่ใช่ `"use server"` เพราะไม่ใช่ action) เช่น `runFriendAction(actionName, input, call)` ใน `actions/friend-action-result.ts` ที่ validate, อ่าน token, เรียก api และแปลง error ไฟล์ `*.action.ts` จึงเหลือบรรทัดเดียว client component import จากไฟล์ helper ได้แค่ `import type`
- **api ตอบ `INVALID_ACCESS_TOKEN` ทั้งที่มี cookie:** เรียก `clearAccessToken()` (ลบแค่ access cookie) แล้วตอบ `formError` "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" ฝั่ง client `router.refresh()` ต่อ proxy จะต่ออายุด้วย refresh token ให้เอง ถ้า refresh token ใช้ไม่ได้ก็ส่งไป `/login` ไม่มี token เลยตั้งแต่ต้นตอบ `formError` เดียวกัน

### API layer

- ขึ้นต้นด้วย `import "server-only"`
- ระบุ type ของ response ด้วย `ApiSuccess<T>` แล้วคืน `res.data.data` (แกะ `{ data }` ออก)
- type ของข้อมูลจาก api อยู่ใน `features/<feature>/types.ts` วันที่เก็บเป็น ISO string ไม่แปลงเป็น `Date`
- **ส่งไฟล์ (multipart):** สร้าง `FormData` แล้วใช้ `api.putForm()` / `api.postForm()` axios ตั้ง `multipart/form-data` พร้อม boundary แทน `Content-Type: application/json` ที่เป็น default ให้เอง ถ้า api ต้องส่งต่อไปที่อื่น (เช่น Cloudinary) ให้ตั้ง `timeout` ยาวขึ้นเฉพาะ request นั้น (`uploadProfileImage` ใช้ 30 วินาที)

```ts
export async function registerUser(body: RegisterUserBody): Promise<User> {
  const res = await api.post<ApiSuccess<User>>("/auth/register", body);
  return res.data.data;
}
```

### โหลดข้อมูลตอน render (Server Component)

หน้าที่แค่แสดงข้อมูล ไม่ต้องผ่าน Server Action ให้ async Server Component ใน `features/<feature>/components/` เรียก api layer เอง ตัวอย่างคือ `UserProfile` ของหน้า `/profile/[userId]`

```
page.tsx ──▶ <Suspense> ──▶ UserProfile (async) ──▶ getAccessToken() + profile.api ──▶ NestJS api
```

- **ต้องอยู่ใน `<Suspense>`:** โปรเจกต์เปิด `cacheComponents` การอ่าน `params` และ cookie เป็นข้อมูลตอน request ถ้าอยู่นอก Suspense จะ error ใน `page.tsx` ให้ส่งค่าเข้า component ด้วย `params.then(({ userId }) => <UserProfile userId={userId} />)` ภายใน `<Suspense>` (ดู `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md`)
- **access token:** อ่านด้วย `getAccessToken()` จาก `features/auth/session.ts` แล้วส่งให้ api layer เป็น argument ส่วน api layer ใส่ header `Authorization: Bearer` เอง และไม่อ่าน cookie proxy ต่ออายุ token ให้ก่อนแล้ว ถ้ายังไม่มี token แปลว่า session หลุด ให้ `redirect("/login")`
- **id จาก URL:** ใส่ใน path ของ api ด้วย `encodeURIComponent` เสมอ กันไม่ให้ไปเรียก path อื่นของ api
- **error:** ถ้าได้ code ที่แปลว่าไม่มีข้อมูลนั้น (`USER_NOT_FOUND`, และ `VALIDATION_ERROR` กรณี id ไม่ใช่ UUID) ให้เรียก `notFound()` แล้วแสดง `not-found.tsx` ที่อยู่ใน segment เดียวกัน error อื่น throw ต่อให้ `app/(main)/error.tsx` แสดง "เกิดข้อผิดพลาด" พร้อมปุ่ม "ลองใหม่" (`retry()` ดึงข้อมูลใหม่) header ยังใช้ได้ตามปกติ
- **loading:** `<Suspense>` ใส่ `fallback` เป็น skeleton ที่ขนาดเท่าของจริง (`components/ui/skeleton.tsx`) หน้าจะไม่กระตุกตอนข้อมูลมา เช่น `ProfileSkeleton` ของหน้าโปรไฟล์ ดูหน้าตาตอนโหลดได้ที่ Next DevTools → Navigation Inspector → Pause on navigations (ปิดแผงแล้ว toggle จะปิดเอง)
- **ผู้ใช้ที่ล็อกอินอยู่:** เรียก `getCurrentUser()` จาก `features/auth/current-user.ts` (`GET /auth/me`) ครอบด้วย React `cache()` เรียกกี่ที่ก็ยิง api ครั้งเดียวต่อ request ตัวอย่างคือ `components/header/current-account-menu.tsx` ที่ส่งเฉพาะ field ที่เมนูใช้ไปให้ client component
- **ส่วนที่อยู่ทุกหน้า (header):** ถ้าโหลดข้อมูลไม่ได้ อย่าให้ทั้งหน้าพัง ให้ catch แล้วแสดงแบบไม่มีข้อมูล เช่นเมนูบัญชีที่ไม่มีการ์ดโปรไฟล์แต่ยัง logout ได้ (เรียก `unstable_rethrow(e)` ก่อนเสมอ เพราะ `getCurrentUser` อาจ `redirect()`)
- **redirect ที่ต้องอ่าน cookie:** ต้องอยู่ใน `<Suspense>` เหมือนกัน และเพราะ stream เริ่มไปแล้ว `redirect()` จะกลายเป็น redirect ฝั่ง client (ได้ `200` ไม่ใช่ `307`) เช่น `/profile` ที่ `RedirectToOwnProfile` ส่งไป `/profile/<id ของตัวเอง>`
- `not-found.tsx` ถูกส่งไปกับทุกหน้าใน segment อยู่แล้ว ถ้าทดสอบด้วย curl อย่าดูแค่ข้อความในหน้า ให้ดู `<meta name="robots" content="noindex">` ซึ่ง Next ใส่ให้เฉพาะตอนเรียก `notFound()` จริง

### Error

- interceptor ใน `lib/api.ts` แปลงทุก error เป็น `ApiError { status, code, message, details }` คนเรียกเช็คด้วย `e instanceof ApiError` และไม่ import axios
- `code` เป็นค่าจาก api ตามเอกสาร `api/docs/api/**` หรือ code ที่ฝั่ง web ตั้งเอง

| `code`             | เกิดเมื่อ                                                             | `status`   |
| ------------------ | ------------------------------------------------------------------ | ---------- |
| `NETWORK_ERROR`    | ไม่ได้ response (api ล่ม, ติดต่อไม่ได้, timeout 10 วินาที)                  | `null`     |
| `INVALID_RESPONSE` | ได้ response แต่ไม่มี `{ error }` envelope ส่วนใหญ่เกิดจากตั้ง `API_URL` ผิด | status จริง |

- เขียนเงื่อนไขจาก `code` เท่านั้น ห้ามใช้ `message` เพราะ api เปลี่ยน message ได้
- ข้อความ error กลางอยู่ใน `lib/error-messages.ts` (`NETWORK_ERROR_MESSAGE`, `DEFAULT_ERROR_MESSAGE`) ไม่เขียนข้อความเดิมซ้ำหลายที่
- `console.error` เฉพาะกรณีที่ไม่ควรเกิด (error ที่ไม่ใช่ `ApiError`, `INVALID_RESPONSE`) เพื่อให้เห็นใน log ฝั่ง server

## Session (token)

- token จาก `POST /auth/login` เก็บใน cookie ที่ Next server ตั้งให้ ผ่าน `setSession(tokens)` ใน `features/auth/session.ts` JavaScript ฝั่งเบราว์เซอร์อ่านไม่ได้
- `features/auth/session.ts` มี `setSession(tokens)`, `getAccessToken()` (ใช้ตอน render ส่งให้ api ที่ต้องล็อกอิน), `getRefreshToken()`, `clearAccessToken()` (ลบแค่ access cookie ให้ proxy ต่ออายุใหม่ ใช้เมื่อ api ปฏิเสธ access token ใน Server Action), `clearSession()` (ลบ cookie ทั้งสองตัว) และ `sessionCookies(tokens)` (ชื่อ ค่า และ option ของ cookie ทั้งสองตัว ให้ proxy ใช้ค่าเดียวกัน)
- เรียก `setSession` / `clearAccessToken` / `clearSession` ได้เฉพาะใน Server Action หรือ Route Handler เพราะตั้งหรือลบ cookie ระหว่าง render ไม่ได้ ส่วน `proxy.ts` ตั้ง cookie ผ่าน `sessionCookies()` บน request และ response เอง

| cookie          | ค่า             | `maxAge`                                                            |
| --------------- | -------------- | ------------------------------------------------------------------- |
| `access_token`  | `accessToken`  | `expiresIn` ลบ 30 วินาที (`ACCESS_TOKEN_EXPIRY_MARGIN`) ตอนนี้ 870 วินาที |
| `refresh_token` | `refreshToken` | 15 วัน (ค่าคงที่ `REFRESH_TOKEN_MAX_AGE` ตรงกับ api)                     |

- `access_token` หมดอายุก่อน token จริง 30 วินาที request ที่ยังมี cookie นี้จึงมีเวลาใช้ token อย่างน้อย 30 วินาที พอ cookie หายไป proxy จะต่ออายุให้

- ทุก cookie เป็น `httpOnly`, `sameSite: "lax"`, `path: "/"` และ `secure` เฉพาะ production (dev เป็น http)
- ถ้า api เปลี่ยนอายุ refresh token ต้องแก้ `REFRESH_TOKEN_MAX_AGE` ด้วย เพราะ api ไม่ได้ส่งค่านี้กลับมา

### Proxy: ต่ออายุ token และ route guard

`src/proxy.ts` ทำงานก่อนทุก request ของหน้า, prefetch และ Server Action (ยกเว้น `_next/static`, `_next/image` และไฟล์ที่มีนามสกุล)

1. **ต่ออายุ token:** ถ้าไม่มี `access_token` แต่มี `refresh_token` จะเรียก `POST /auth/refresh` ผ่าน `refreshSession()` แล้วตั้ง cookie ชุดใหม่ทั้งบน request (หน้าที่กำลัง render เห็นทันที) และ response (ให้เบราว์เซอร์เก็บ)
   - refresh token ใช้ไม่ได้แล้ว (`INVALID_REFRESH_TOKEN`) → ลบ cookie ทั้งสองตัว
   - api ติดต่อไม่ได้ → ถือว่ายังไม่ล็อกอินใน request นี้ แต่เก็บ cookie ไว้ลองใหม่ request หน้า
   - request ที่มาพร้อมกันด้วย refresh token ตัวเดียวกัน (เช่น หน้า + prefetch) ใช้ผลลัพธ์เดียวกัน 10 วินาที เพราะ refresh token ใช้ได้ครั้งเดียว ตัวที่แพ้จะได้ `401` แล้วหลุดจากระบบ ตัวนี้อยู่ใน memory จึงกันได้เฉพาะใน process เดียว ถ้ารันหลาย instance ยังมี grace period 10 วินาทีของ api ช่วยไม่ให้ session ถูกเพิกถอน
2. **route guard:** `AUTH_PAGES` (`/login`, `/register`) สำหรับคนที่ยังไม่ล็อกอิน ถ้าล็อกอินแล้วจะถูกส่งไป `/` หน้าอื่นทุกหน้าต้องล็อกอิน ถ้ายังไม่ล็อกอินจะถูกส่งไป `/login`
   - **หน้าใหม่ต้องล็อกอินโดยอัตโนมัติ** ถ้าจะทำหน้าที่ไม่ต้องล็อกอิน ต้องแก้ `proxy.ts`
   - เป็นการเช็คแบบ optimistic ดูแค่ว่ามี cookie ไม่ได้ตรวจ token จริง ตัวที่ตรวจจริงคือ api ทุก request ที่ต้องใช้ access token

### Logout

- `logoutAction` เรียก `POST /auth/logout` แล้ว `clearSession()` เสมอ แม้ api จะล้ม ผู้ใช้ต้องหลุดจากระบบในเครื่องนี้ทุกครั้ง
- `logoutAction` **ไม่ `redirect()`** ฝั่ง client เป็นคนเปลี่ยนหน้าด้วย `window.location.replace("/login")` ซึ่งโหลดหน้าใหม่ทั้งหน้า
- เหตุผล: โปรเจกต์เปิด `cacheComponents` Next จึงเก็บหน้าที่เคยเปิดไว้ใน `<Activity>` ที่ซ่อนอยู่ (สูงสุด 3 route) ทั้ง state และ DOM ถ้าเปลี่ยนหน้าแบบ client-side ข้อมูลของ session เดิมจะยังค้างในเบราว์เซอร์ (ดู `node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md` หัวข้อ State and authentication)

## Environment variables

- อยู่ใน `.env` (gitignored) และต้องเพิ่มใน `.env.example` ที่ commit ด้วยทุกครั้ง พร้อม comment อธิบาย
- ค่าที่ใช้ฝั่ง server เท่านั้นห้ามขึ้นต้นด้วย `NEXT_PUBLIC_` เช่น `API_URL`
- ถ้าค่าที่จำเป็นไม่ได้ตั้งไว้ให้ throw ตั้งแต่ตอนโหลด module (ดู `lib/api.ts`)

## Git

- Commit message ใช้ [Conventional Commits](https://www.conventionalcommits.org/) ภาษาอังกฤษ เช่น `feat: ...`, `refactor: ...`, `chore: ...`, `style: ...`
- งานที่ไม่เกี่ยวกันแยก commit เช่น `chore: add shadcn alert component` แยกจาก feature ที่ใช้มัน
- `git add` ทีละไฟล์ ห้าม `git add -A`
- ก่อน commit ต้องผ่าน `pnpm exec tsc --noEmit`, `pnpm lint` และ `pnpm format`
