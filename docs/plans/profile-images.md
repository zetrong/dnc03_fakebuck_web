# Plan: อัปโหลดรูปโปรไฟล์และรูปหน้าปก (ฝั่ง Web)

> **สถานะ:** กำลัง implement (ขั้น 7–9 เสร็จ ต่อไปขั้น 10)
>
> ฝั่ง API เสร็จแล้ว (ขั้น 1–6) ดูเอกสารใน repo api ที่ `docs/api/users/update-profile-image.md` และ `docs/api/users/update-cover-image.md`

## ที่มา

`/profile/[userId]` แสดงรูปโปรไฟล์และรูปหน้าปกได้แล้ว แต่ยังไม่มีทางตั้งค่ารูป

เป้าหมาย: เจ้าของโปรไฟล์กดปุ่มกล้องบนรูปโปรไฟล์หรือรูปหน้าปก → เลือกไฟล์ → อัปโหลด → หน้าโปรไฟล์และ avatar ใน header เปลี่ยนเป็นรูปใหม่

## การตัดสินใจ

| เรื่อง              | เลือก                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| เส้นทางไฟล์         | Client Component → Server Action (`FormData`) → `features/profile/api` → NestJS → Cloudinary (BFF เดิม)                       |
| UX                | **อัปโหลดทันที** หลังเลือกไฟล์ แสดง spinner ระหว่างรอ สำเร็จแล้ว `router.refresh()` (dialog preview ทำทีหลังได้)                         |
| แสดง error        | toast ของ shadcn `sonner` เพราะไม่ใช่ฟอร์ม และปุ่มวางทับรูปจึงไม่มีที่วาง `Alert` ยอมรับ dependency `sonner` + `next-themes` ที่ CLI ติดตั้งให้ |
| ใครเห็นปุ่ม          | เฉพาะเจ้าของโปรไฟล์ (`isOwner`)                                                                                                |
| ปุ่มกล้องกลม         | `size="icon-lg"` + `className="rounded-full"` (ไม่เพิ่ม variant เพราะห้ามแก้ `components/ui/`)                                    |
| map error ของ api | ทำใน action นี้เอง ยังไม่แยกเป็น helper กลาง (ค่อยแยกเมื่อมี action ที่ 3 ที่ต้องใช้)                                                       |

ข้อจำกัดไฟล์ตาม API: `image/jpeg`, `image/png`, `image/webp` ไม่เกิน 5 MB (API ตรวจชนิดจากเนื้อไฟล์ ฝั่ง web ตรวจจาก `File.type` ได้อย่างเดียว จึงเป็นแค่ด่านแรก)

## โครงสร้างโค้ด

### API function: `src/features/profile/api/profile.api.ts`

- เพิ่ม `uploadProfileImage(image, accessToken)` และ `uploadCoverImage(image, accessToken)` คืน `User` (`features/auth/types`) เพราะ API ตอบเป็น `UserDto` ที่มี email
- ใช้ `api.putForm()` ของ axios ส่ง `FormData` field `image` axios ตั้ง `multipart/form-data` และ boundary ให้เอง แทน `Content-Type: application/json` ที่เป็น default ของ `lib/api.ts`
- ตั้ง `timeout` 30 วินาทีเฉพาะ request นี้ เพราะ API ต้องส่งต่อไป Cloudinary อีกทอด (default 10 วินาที)

### Schema: `src/features/profile/schemas/upload-image.schema.ts`

```ts
// Mirrors api/docs/api/users/update-{profile,cover}-image.md.
z.object({
  kind: z.enum(["profile", "cover"]),
  image: z.file().max(5 MB).mime(["image/jpeg", "image/png", "image/webp"]),
});
```

ข้อความ error เป็นภาษาไทย export ข้อความไว้ให้ action ใช้ตอน map error จาก API ด้วย

### Server Action: `src/features/profile/actions/upload-image.action.ts`

- `uploadImageAction(formData: FormData)` แล้ว validate ซ้ำด้วย schema เดียวกัน
- อ่าน token ด้วย `getAccessToken()` ถ้าไม่มีตอบ `formError` เซสชันหมดอายุ (ไม่ `redirect()`)
- เลือก `uploadProfileImage` หรือ `uploadCoverImage` ตาม `kind`
- คืน `UploadImageResult = { ok: true } | { ok: false; code; fieldErrors?: { image?: string }; formError?: string }`
- map error:

| `error.code`                                   | ผลลัพธ์                                                                             |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| `VALIDATION_ERROR` (`details[].field = image`) | `fieldErrors.image` ภาษาไทยตาม `details[].code` (`required`, `invalid_file_type`) |
| `PAYLOAD_TOO_LARGE`                            | `fieldErrors.image`: ขนาดเกิน 5 MB                                                 |
| `IMAGE_UPLOAD_FAILED`                          | `formError`: อัปโหลดรูปไม่สำเร็จ                                                      |
| `INVALID_ACCESS_TOKEN`                         | `formError`: เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่                                          |
| `NETWORK_ERROR`                                | `formError`: `NETWORK_ERROR_MESSAGE`                                              |
| อื่นๆ                                            | `formError`: `DEFAULT_ERROR_MESSAGE`                                              |

- log แค่ `status` และ `code` ไม่ log ไฟล์หรือ error object (`ApiError.cause` มี request ทั้งก้อนรวมไฟล์)

### Config: `next.config.ts`

- `experimental.serverActions.bodySizeLimit: "6mb"` (default 1 MB และต้องเผื่อ overhead ของ multipart ดู `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/serverActions.md`)
- proxy buffer body ได้ 10 MB (`proxyClientMaxBodySize` default) จึงไม่ต้องแก้

### Toast และ spinner

- `pnpm dlx shadcn@latest add sonner spinner` แล้ว `pnpm format`
- วาง `<Toaster />` ใน root layout

### ตรวจว่าเป็นเจ้าของ: `src/features/profile/components/user-profile.tsx`

- เรียก `getCurrentUser()` คู่กับ `getUserById(userId, accessToken)` (`getCurrentUser` ใช้ `cache()` และ header เรียกอยู่แล้ว จึงไม่ยิง API ซ้ำ)
- `isOwner = currentUser.id === user.id` เทียบกับ `id` ที่ API คืน ไม่ใช่ `userId` จาก URL เพราะ API รับ UUID ได้ทั้งตัวพิมพ์เล็กและใหญ่
- ส่งแค่ `isOwner` ลงไป ไม่ส่ง object user (มี email)

### ปุ่มอัปโหลด: `src/features/profile/components/profile-image-upload-button.tsx`

- `"use client"` รับ prop `kind: "profile" | "cover"`
- ปุ่ม + `<input type="file" hidden accept="image/jpeg,image/png,image/webp">`
- เมื่อเลือกไฟล์: ตรวจด้วย schema ฝั่ง client ก่อน → สร้าง `FormData` → เรียก action ใน `useTransition`
- ระหว่างรอ: `disabled={isPending}` + `<Spinner />`
- สำเร็จ: `router.refresh()` เพื่อให้ทั้งหน้าและ header โหลดรูปใหม่
- ล้มเหลว: toast ข้อความจาก `fieldErrors.image` หรือ `formError`
- `try/catch` รอบการเรียก action: `unstable_rethrow(e)` ก่อน แล้ว `TypeError` → `NETWORK_ERROR_MESSAGE` อื่นๆ → `DEFAULT_ERROR_MESSAGE`
- reset ค่า input หลังเลือก เพื่อให้เลือกไฟล์เดิมซ้ำได้

### วางปุ่ม: `src/features/profile/components/profile-header.tsx`

- รับ prop `isOwner`
- รูปโปรไฟล์: ห่อ `Avatar` ด้วย wrapper `relative` (ย้าย `-mt-[84px]` ไปที่ wrapper) แล้ววางปุ่มกล้องกลมที่มุมล่างขวา
- รูปหน้าปก: เพิ่ม `relative` ให้กล่อง cover แล้ววางปุ่ม "แก้ไขรูปหน้าปก" ที่มุมล่างขวา
- ปุ่มวางทับรูป ไม่ทำให้ layout เปลี่ยน จึงไม่ต้องแก้ `profile-skeleton.tsx`

### Conventions

อัปเดต `docs/conventions.md` ตามขั้นที่เพิ่มเรื่องใหม่: การส่ง multipart ผ่าน `api.putForm`, Server Action ที่รับ `FormData`, `bodySizeLimit`, การใช้ toast (แยก commit `docs:`)

## ลำดับการ implement

ทำทีละขั้น: ทำเฉพาะขั้นนั้น → ตรวจ → ผู้ใช้ทดสอบ → commit → push เมื่อสั่ง (เลขขั้นต่อจากฝั่ง API ซึ่งเป็นขั้น 1–6)

- [x] **7. API function + schema + `uploadImageAction` + `bodySizeLimit`** ยังไม่มี UI ตรวจด้วย tsc, lint, build (ทดสอบ schema และ `putForm` กับ api จริงด้วย node script แล้ว)
- [x] **8. shadcn `sonner` + `spinner` + `<Toaster />`**
- [x] **9. `isOwner` + ปุ่มกล้องบนรูปโปรไฟล์** ผู้ใช้ทดสอบ end-to-end ในเบราว์เซอร์ avatar ใน header ต้องเปลี่ยนด้วย
- [ ] **10. ปุ่มรูปหน้าปก** ใช้ component เดิมกับ `kind="cover"`
- [ ] **11. (ทางเลือก)** ย่อขนาดรูปที่โหลด: ใส่ transformation ใน URL ของ Cloudinary (เช่น `c_fill,w_336,h_336`) หรือเปลี่ยนไปใช้ `next/image` พร้อม `images.remotePatterns` ของ `res.cloudinary.com` (ตอนนี้ cover เป็น CSS background และ avatar เป็น `<img>` ของ Radix)

## การทดสอบ

- `pnpm format`, `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` ผ่าน
- ในเบราว์เซอร์ (ด้วยบัญชีทดสอบ):
  - เปิดโปรไฟล์ตัวเองเห็นปุ่ม เปิดโปรไฟล์คนอื่นไม่เห็นปุ่ม
  - อัปรูปโปรไฟล์แล้วรูปเปลี่ยนทั้งในหน้าและใน header
  - อัปรูปหน้าปกแล้วรูปหน้าปกเปลี่ยน
  - ไฟล์ผิดชนิดหรือใหญ่เกิน 5 MB ได้ toast ภาษาไทย และไม่มี request ไปถึง API
  - ไฟล์ที่เปลี่ยนนามสกุลเป็น `.jpg` ผ่านด่าน client แต่ API ตอบ `invalid_file_type` ได้ toast ภาษาไทย
  - ระหว่างอัปโหลดปุ่มถูก disable และมี spinner
