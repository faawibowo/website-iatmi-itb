# CLAUDE.md — IATMI ITB Website

Dokumen ini adalah spesifikasi lengkap untuk membangun website organisasi **IATMI ITB**. Gunakan dokumen ini sebagai referensi utama saat mengimplementasikan project — mencakup tech stack, struktur folder, database schema, daftar halaman, fitur per role, dan API endpoint.

---

## 1. Overview

Website organisasi dengan dua area:
- **Public area**: siapa saja bisa lihat home page, kegiatan (current & upcoming), dan artikel.
- **Member area**: butuh login, role-based access control (RBAC). Member bisa membuat post (event/artikel/gambar) kalau punya role yang sesuai, dan menerima evaluation report dari divisi HR.

Repo dipisah menjadi dua:
- `iatmi-frontend` — Next.js
- `iatmi-backend` — NestJS (REST API)

---

## 2. Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 14+ (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT (access + refresh token), `@nestjs/passport`, `passport-jwt` |
| RBAC | Role & Permission many-to-many, custom Guards + Decorators di NestJS |
| File storage | S3-compatible (Cloudflare R2 / Supabase Storage / MinIO) untuk gambar post |
| Deployment (opsional) | FE di Vercel, BE + DB di Railway/Render, atau VPS + Docker Compose + Nginx |

---

## 3. Struktur Folder (ringkas)

### Backend (`iatmi-backend`)
```
src/
  auth/            # login, refresh token, guards, strategies
  users/           # CRUD user, assign role
  roles/           # CRUD role & permission
  divisions/       # CRUD divisi
  posts/           # CRUD post (event/article/image)
  events/          # detail event (extension dari post)
  evaluations/     # CRUD evaluation report
  media/           # upload & manajemen file
  common/
    decorators/    # @Roles(), @Permissions(), @CurrentUser()
    guards/        # RolesGuard, PermissionsGuard, JwtAuthGuard
  prisma/
    schema.prisma
```

### Frontend (`iatmi-frontend`)
```
app/
  (public)/
    page.tsx                 # home
    kegiatan/page.tsx
    kegiatan/[slug]/page.tsx
    artikel/page.tsx
    artikel/[slug]/page.tsx
    login/page.tsx
  (member)/
    dashboard/page.tsx
    dashboard/posts/page.tsx
    dashboard/posts/new/page.tsx
    dashboard/posts/[id]/edit/page.tsx
    dashboard/evaluations/page.tsx
    dashboard/evaluations/new/page.tsx
    dashboard/evaluations/[id]/page.tsx
    dashboard/users/page.tsx
    dashboard/users/[id]/page.tsx
    dashboard/roles/page.tsx
    dashboard/profile/page.tsx
```

---

## 4. Database Schema (Prisma)

```prisma
model User {
  id            String   @id @default(uuid())
  name          String
  email         String   @unique
  passwordHash  String
  nim           String?  @unique   // nomor induk mahasiswa, opsional
  phone         String?
  avatarUrl     String?
  isActive      Boolean  @default(true)
  divisionId    String?
  division      Division? @relation(fields: [divisionId], references: [id])

  userRoles     UserRole[]
  posts         Post[]           @relation("PostAuthor")
  evaluationsReceived Evaluation[] @relation("EvaluationMember")
  evaluationsGiven    Evaluation[] @relation("EvaluationEvaluator")
  refreshTokens RefreshToken[]

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Role {
  id          String   @id @default(uuid())
  name        String   @unique   // e.g. super_admin, admin, hr, content_creator, member
  description String?

  rolePermissions RolePermission[]
  userRoles       UserRole[]
}

model Permission {
  id          String @id @default(uuid())
  name        String @unique   // e.g. post:create, post:delete, evaluation:create, evaluation:view_all, user:manage, role:manage
  description String?

  rolePermissions RolePermission[]
}

model RolePermission {
  roleId       String
  permissionId String
  role         Role       @relation(fields: [roleId], references: [id])
  permission   Permission @relation(fields: [permissionId], references: [id])

  @@id([roleId, permissionId])
}

model UserRole {
  userId String
  roleId String
  user   User @relation(fields: [userId], references: [id])
  role   Role @relation(fields: [roleId], references: [id])

  @@id([userId, roleId])
}

model Division {
  id          String @id @default(uuid())
  name        String @unique   // e.g. HR, Media, Event, Eksternal
  description String?
  users       User[]
}

enum PostType {
  EVENT
  ARTICLE
  IMAGE
}

enum PostStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

model Post {
  id          String     @id @default(uuid())
  authorId    String
  author      User       @relation("PostAuthor", fields: [authorId], references: [id])
  type        PostType
  title       String
  slug        String     @unique
  content     String     @db.Text
  status      PostStatus @default(DRAFT)
  publishedAt DateTime?

  media       PostMedia[]
  event       Event?

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model PostMedia {
  id       String  @id @default(uuid())
  postId   String
  post     Post    @relation(fields: [postId], references: [id], onDelete: Cascade)
  url      String
  type     String  // image | video | document
  order    Int     @default(0)
}

model Event {
  id           String   @id @default(uuid())
  postId       String   @unique
  post         Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  startDate    DateTime
  endDate      DateTime?
  location     String?
  // status "current"/"upcoming"/"past" dihitung on-the-fly dari startDate/endDate, tidak disimpan
}

enum EvaluationStatus {
  DRAFT
  SUBMITTED
}

model Evaluation {
  id           String   @id @default(uuid())
  memberId     String
  member       User     @relation("EvaluationMember", fields: [memberId], references: [id])
  evaluatorId  String
  evaluator    User     @relation("EvaluationEvaluator", fields: [evaluatorId], references: [id])
  period       String   // e.g. "2026-Semester-1"
  score        Int?
  notes        String?  @db.Text
  status       EvaluationStatus @default(DRAFT)

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  tokenHash String
  expiresAt DateTime
  revoked   Boolean  @default(false)
  createdAt DateTime @default(now())
}
```

**Catatan desain:**
- `UserRole` many-to-many → satu user bisa punya lebih dari satu role sekaligus (misal: Member + Content Creator, atau Member + HR).
- Status event (current/upcoming/past) **tidak disimpan di DB**, dihitung dari `startDate`/`endDate` dibanding waktu sekarang — supaya tidak perlu cron job update status.
- `PostMedia` terpisah dari `Post` supaya satu post bisa punya banyak gambar/lampiran (post tipe IMAGE bisa multi-gambar).

---

## 5. Role & Permission Default (seed data)

| Role | Deskripsi | Permission |
|---|---|---|
| `super_admin` | Kontrol penuh | semua permission |
| `admin` | Pengurus inti | `user:manage`, `post:create`, `post:edit_any`, `post:delete_any`, `post:publish` |
| `content_creator` | Role khusus bisa bikin post (bisa diberikan ke member manapun) | `post:create`, `post:edit_own`, `post:delete_own` |
| `hr` | Divisi HR | `evaluation:create`, `evaluation:view_all` |
| `member` | Default role semua akun | `evaluation:view_own`, `profile:edit_own` |

Permission dicek lewat kombinasi Guard: `@Roles('admin')` untuk cek role langsung, atau `@Permissions('post:create')` untuk cek granular by permission — pilih permission-based supaya lebih fleksibel kalau ke depan role baru bermunculan.

---

## 6. Desain & Tampilan (UI/UX)

> Referensi utama: **grand design terbaru IATMI SM ITB** — contoh konten IG "Welcome Aboard! Officer Announcement #SimfoniKarya". Gaya ini lebih *vibrant/modern-gradient*, bukan cuma flat-corporate seperti logo formalnya. Logo asli (droplet emas + lingkaran navy) tetap dipakai sebagai lambang resmi (navbar, favicon, footer), tapi elemen hero/banner/campaign section di website mengikuti gaya gradient ini.

### Arah gaya visual
- Dua lapis identitas: **(1) Brand formal** — logo, warna navy/emas/marun, dipakai di navbar, footer, dokumen resmi (evaluation report, sertifikat). **(2) Gaya konten/campaign** — gradient vibrant + tipografi bold-italic, dipakai di hero section, banner event, card highlight — biar "kerasa" IATMI SM ITB yang aktif di medsos.
- Public pages: kombinasi keduanya — navbar & footer tetap formal (navy), tapi hero section dan card event/artikel pakai treatment gradient ala poster IG.
- Member area (dashboard) tetap netral/functional (form, tabel) — gradient dipakai secukupnya saja (misal header dashboard, empty state), jangan dipakai di semua tempat supaya tetap nyaman dipakai kerja sehari-hari.

### Palet warna

**Brand formal (dari logo):**
| Token | Hex | Pemakaian |
|---|---|---|
| `primary` | `#1B2A6B` (biru navy) | navbar, sidebar member, tombol utama, teks heading |
| `secondary` | `#F2B90C` (kuning emas) | aksen, badge, garis dekoratif |
| `accent` | `#5C2E1E` (coklat marun) | aksen dekoratif sekunder, divider |

**Gradient campaign (dari gaya konten IG):**
| Token | Hex | Posisi gradient | Pemakaian |
|---|---|---|---|
| `gradient-from` | `#3C4E9E` (indigo/biru) | kiri-atas | hero banner home, banner event highlight |
| `gradient-via` | `#8B5FC0` (ungu/magenta) | tengah | hero banner, badge "Batch/Angkatan", tag campaign |
| `gradient-to` | `#3FBFA0` (teal/hijau) | kanan-bawah | hero banner, footer CTA section |

Contoh Tailwind: `bg-gradient-to-br from-[#3C4E9E] via-[#8B5FC0] to-[#3FBFA0]`, biasanya di-overlay di atas foto kegiatan dengan opacity/blend supaya foto tetap terlihat samar di belakang (lihat contoh poster IG — foto rapat jadi background dengan gradient wash di atasnya).

**Netral & status (tetap):**
| Token | Hex | Pemakaian |
|---|---|---|
| `neutral-dark` | `#1A1A1A` | teks utama |
| `neutral-light` | `#F7F5EF` | background section, card |
| `success` | `#2E7D32` | status published/aktif |
| `warning` | `#C77700` | status draft |
| `danger` | `#C62828` | delete/error, evaluation score rendah |

Definisikan semua sebagai CSS variable/Tailwind theme config (`tailwind.config.ts`), jangan hardcode hex di komponen. Pastikan kontras teks di atas `primary`/gradient tetap pakai teks putih (`#FFFFFF`) supaya AA-accessible.

### Tipografi
- **Body/UI font**: `Inter` atau `Plus Jakarta Sans` — dipakai di seluruh dashboard, form, tabel, artikel body. Load via `next/font`.
- **Display/headline font** (khusus hero & banner, meniru gaya poster IG): font bold-condensed-italic, misal `Poppins ExtraBold Italic` atau `Archivo Black`. Dipakai untuk judul besar di hero home ("Selamat Datang di IATMI SM ITB!") dan banner highlight event — bukan untuk body text biasa.
- Scale: `text-5xl/4xl` bold-italic untuk hero headline, `text-xl` italic untuk sub-headline, `text-xl` reguler section title, `text-base` body, `text-sm` metadata.

### Gaya Hero/Banner (mengikuti grand design IG)
Pola ini dipakai untuk hero home page dan card/banner highlight event (bukan untuk halaman dashboard biasa):
- Background: foto kegiatan → di-overlay gradient duotone (`gradient-from/via/to`) dengan blend mode multiply/overlay agar foto tetap terlihat samar.
- Opsional dot-pattern kecil di pojok atas sebagai aksen (seperti di poster referensi).
- Logo kecil (versi putih/kontras) + tagline/campaign hashtag di pojok atas (misal untuk section "recruitment" atau campaign tertentu).
- Label chip kecil di atas headline (background putih/translucent, teks warna gelap, bold non-italic) — contoh: "Upcoming Event", "Officer Recruitment" → dipetakan ke field `Event.location`/tag atau kategori post.
- Headline besar bold-italic (2 baris: judul utama + sub-judul lebih kecil italic).
- Badge kecil gradient rounded (mis. "Batch 1.0" di referensi) → bisa dipetakan ke field seperti nomor angkatan/periode event.
- Panah navigasi bulat di kanan (untuk carousel banner kalau hero-nya berupa slider beberapa event/pengumuman).
- Footer bar kontak media sosial (ikon + handle, background pill/rounded rectangle semi-transparan) — bagus dijadikan referensi untuk **footer component** di seluruh public pages (Instagram, Email, LinkedIn, Line).

### Layout per tipe halaman
- **Public — Home**: navbar sticky (logo formal + menu: Home/Kegiatan/Artikel/Login) → **hero banner bergaya gradient** (lihat pola di atas, bisa carousel beberapa announcement/event terbaru) → grid 3-kolom upcoming events (card foto + gradient wash tipis + tanggal/judul/lokasi) → grid artikel terbaru (card lebih flat/netral) → footer gaya pill sosial media + info kontak.
- **Public — List (Kegiatan/Artikel)**: filter/tab di atas (current/upcoming/past untuk kegiatan), grid card responsif (3 kolom desktop → 1 kolom mobile) — card event pakai sedikit gradient overlay di foto, card artikel lebih netral, pagination di bawah.
- **Public — Detail**: gambar cover full-width dengan gradient wash tipis di bagian bawah (untuk keterbacaan judul yang di-overlay di atas gambar), judul + meta (tanggal, lokasi/author), body content netral, galeri gambar (kalau ada), tombol share.
- **Member — Dashboard**: header/topbar ringkasan bisa pakai aksen gradient tipis (bar sapuan warna di top dashboard), tapi sidebar & konten utama tetap netral (background `neutral-light`, card putih) supaya nyaman dipakai kerja. Card ringkasan: upcoming event, post terbaru, status evaluation.
- **Member — List/Table pages** (posts, users, evaluations): tabel dengan search + filter di atas, aksi per baris (edit/delete/lihat detail) via icon button, tombol "+ Tambah" di kanan atas. Fully netral, no gradient.
- **Member — Form pages** (create/edit post, create evaluation): layout single-column max-width (biar fokus), label di atas input, tombol "Simpan sebagai Draft" (outline) + "Publish" (solid gradient/primary) berdampingan untuk post; textarea besar untuk notes evaluation.

### Komponen UI (shadcn/ui)
- Gunakan: `Button`, `Card`, `Badge` (status post/event + badge gradient untuk campaign tag), `Table`, `Dialog` (confirm delete), `Sheet` (sidebar mobile), `Tabs` (filter current/upcoming/past), `Carousel` (untuk hero banner multi-slide), `Form` + `react-hook-form` + `zod` untuk validasi, `Toast` untuk notifikasi sukses/error, `Skeleton` untuk loading state.
- Badge warna per status: `PUBLISHED` = hijau, `DRAFT` = kuning/oranye, `ARCHIVED` = abu-abu. Badge campaign/tag (opsional, non-status) pakai gradient chip seperti pola "Batch 1.0" di referensi.

### Responsif
- Mobile-first. Sidebar member area jadi `Sheet` (drawer) di bawah breakpoint `md`. Tabel di mobile beralih ke card list (bukan scroll horizontal) untuk data penting (posts, evaluations). Hero banner tetap full-bleed di mobile, headline turun ke `text-3xl` supaya tidak overflow.

### Asset logo
- Simpan file logo IATMI SM ITB di `iatmi-frontend/public/logo/` — minimal 2 versi: `logo-full-color.png` (untuk navbar terang/light background) dan `logo-white.png` atau versi outline putih (untuk navbar/footer dengan background `primary` biru navy, dan untuk dipasang di atas hero banner gradient).
- Ukuran navbar: tinggi ±40-48px, jaga aspect ratio. Untuk favicon, crop bagian droplet+lingkaran biru saja (tanpa teks "IATMI SM ITB") supaya jelas di ukuran kecil.

### Empty & error state
- Setiap halaman list butuh empty state (ilustrasi/icon sederhana + teks + CTA), bukan tabel kosong polos.
- Halaman 403 (tidak punya akses) dan 404 custom, bukan bawaan Next.js.

---

## 7. Halaman & Fitur

### Public (tanpa login)
| Halaman | Fitur |
|---|---|
| `/` (Home) | Hero section tentang IATMI ITB, preview upcoming events, preview artikel terbaru |
| `/kegiatan` | List semua event, filter: current / upcoming / past (dihitung dari tanggal) |
| `/kegiatan/[slug]` | Detail event: deskripsi, lokasi, tanggal, galeri gambar |
| `/artikel` | List artikel publik (post tipe ARTICLE yang published) |
| `/artikel/[slug]` | Detail artikel |
| `/login` | Form login (email + password) |

### Member Area (butuh login)
| Halaman | Role yang bisa akses | Fitur |
|---|---|---|
| `/dashboard` | semua member | Overview: event terdekat, post terbaru, ringkasan evaluation |
| `/dashboard/posts` | `content_creator`, `admin`, `super_admin` | List & manage post milik sendiri (admin bisa lihat semua) |
| `/dashboard/posts/new` | `content_creator`, `admin`, `super_admin` | Form create post — pilih tipe (event/artikel/gambar), upload media, set draft/publish |
| `/dashboard/posts/[id]/edit` | pemilik post / admin | Edit & delete post |
| `/dashboard/evaluations` | semua member | Member biasa: lihat evaluation report miliknya sendiri. HR/admin: lihat semua evaluation |
| `/dashboard/evaluations/new` | `hr`, `super_admin` | Form buat evaluation report untuk member tertentu (pilih member, period, score, notes) |
| `/dashboard/evaluations/[id]` | pemilik evaluation / hr / admin | Detail evaluation |
| `/dashboard/users` | `admin`, `super_admin` | List semua akun member, create akun baru, assign/cabut role, aktif/nonaktifkan akun |
| `/dashboard/users/[id]` | `admin`, `super_admin` | Edit detail user & role assignment |
| `/dashboard/roles` | `super_admin` | Manage role & permission (buat role baru, atur permission per role) |
| `/dashboard/profile` | semua member | Edit profil sendiri (nama, foto, no. HP) |

**Catatan alur akun**: registrasi member **tidak self-service** — akun dibuat oleh `admin`/`super_admin` di `/dashboard/users`, lalu diberi role awal (default `member`). Ini sesuai kebutuhan "bisa bikin akun dan ngasih role".

---

## 8. API Endpoints (ringkas)

```
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

GET    /users                  [admin, super_admin]
POST   /users                  [admin, super_admin]
GET    /users/:id              [admin, super_admin, self]
PATCH  /users/:id              [admin, super_admin, self (limited fields)]
POST   /users/:id/roles        [super_admin]     # assign role
DELETE /users/:id/roles/:roleId [super_admin]    # cabut role

GET    /roles                  [super_admin]
POST   /roles                  [super_admin]
PATCH  /roles/:id              [super_admin]
GET    /permissions            [super_admin]

GET    /posts                  [public: hanya published]
GET    /posts/:slug            [public: hanya published]
GET    /posts/mine             [content_creator, admin]
POST   /posts                  [content_creator, admin, super_admin]  # permission post:create
PATCH  /posts/:id              [pemilik, admin]                        # permission post:edit_own/post:edit_any
DELETE /posts/:id              [pemilik, admin]
POST   /posts/:id/media        [pemilik, admin]  # upload gambar

GET    /events                 [public]  # ?status=upcoming|current|past
GET    /events/:slug           [public]

GET    /evaluations            [self: hanya milik sendiri; hr/admin: semua atau filter by member]
POST   /evaluations            [hr, super_admin]
GET    /evaluations/:id        [pemilik, hr, admin]
PATCH  /evaluations/:id        [hr yang membuat, super_admin]
```

---

## 9. Auth & RBAC Flow

1. Login → BE validasi email/password → generate `access_token` (short-lived, ±15 menit) + `refresh_token` (disimpan hash-nya di tabel `RefreshToken`, long-lived, ±7 hari).
2. FE simpan `access_token` di memory (bukan localStorage) dan `refresh_token` di httpOnly cookie.
3. Setiap request ke endpoint protected → `JwtAuthGuard` validasi token → decorate `request.user` dengan roles & permissions user (di-resolve dari `UserRole` → `RolePermission`).
4. `PermissionsGuard` cek apakah user punya permission yang dibutuhkan endpoint (via `@Permissions('post:create')` decorator).
5. FE: middleware Next.js cek token untuk proteksi route `/dashboard/*`, dan UI (menu, tombol) disembunyikan berdasarkan permission user yang didapat dari `/auth/me`.

---

## 10. Environment Variables

**Backend (`.env`)**
```
DATABASE_URL=postgresql://user:pass@localhost:5432/iatmi
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
STORAGE_ENDPOINT=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
STORAGE_BUCKET=
FRONTEND_URL=http://localhost:3000
PORT=4000
```

**Frontend (`.env.local`)**
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

---

## 11. Urutan Eksekusi yang Disarankan (untuk Claude Code)

1. Setup monorepo/dua repo, init NestJS + Prisma, init Next.js + Tailwind + shadcn/ui.
2. Buat schema Prisma di atas → migrate → seed data: roles, permissions, role-permission mapping, 1 akun `super_admin` default.
3. Modul `auth`: login, refresh token, `JwtAuthGuard`, `PermissionsGuard`, `@CurrentUser()` decorator.
4. Modul `users` + `roles`: CRUD user, assign role — ini prasyarat sebelum modul lain karena semua fitur bergantung pada role.
5. Modul `posts` + `events` + upload media.
6. Modul `evaluations`.
7. FE: layout public (home, kegiatan, artikel) → layout member (dashboard + sidebar dinamis sesuai permission) → integrasi API bertahap sesuai urutan modul BE.
8. Terakhir: polish UI, empty states, dan error handling (401/403 redirect ke login/halaman "tidak punya akses").

---

## 12. Cara Menjalankan Project (Development)

Prasyarat: Node.js 18+, Docker (untuk Postgres lokal via Compose — bisa diganti Postgres lokal/manual asal `DATABASE_URL` disesuaikan).

### Backend (`backend/`)

```bash
cd backend
npm install
cp .env.example .env        # sesuaikan secret/DATABASE_URL kalau perlu

npm run db:up                # start Postgres via docker compose (service "db", port 5432)
npm run prisma:migrate       # apply schema Prisma → tabel dibuat
npm run prisma:seed          # seed roles, permissions, 1 divisi default, akun super_admin
npm run prisma:seed:demo     # opsional: seed konten contoh (event & artikel IATMI SM ITB + gambar placeholder)

npm run start:dev            # jalan di http://localhost:4000
```

- Kredensial `super_admin` default dicetak ke console setelah `prisma:seed` (default: `superadmin@iatmi.itb.ac.id` / `ChangeMe123!`, override lewat env `SEED_SUPER_ADMIN_EMAIL` / `SEED_SUPER_ADMIN_PASSWORD` sebelum seed dijalankan).
- File yang diupload (media post) disimpan lokal di `backend/uploads/` dan di-serve di `/uploads/*` (silakan ganti ke S3-compatible provider di `src/media/media.service.ts` untuk production, sesuai env `STORAGE_*`).
- `npm run db:up` cukup dijalankan sekali (data Postgres persist di Docker volume). Kalau container sudah jalan, langsung lanjut ke `start:dev`.

### Frontend (`frontend/`)

```bash
cd frontend
npm install
# .env.local sudah berisi NEXT_PUBLIC_API_URL=http://localhost:4000 — sesuaikan kalau backend beda host/port

npm run dev                  # jalan di http://localhost:3000
```

Backend harus sudah jalan di `http://localhost:4000` (atau sesuai `NEXT_PUBLIC_API_URL`) supaya halaman publik (home/kegiatan/artikel) dan login berfungsi — kalau backend mati, halaman publik tetap render dengan empty state (tidak crash).

### Alur coba cepat (smoke test)

1. Buka `http://localhost:3000/login`, login pakai kredensial `super_admin` dari hasil seed.
2. Setelah login, otomatis redirect ke `/dashboard` — sidebar menu menyesuaikan role/permission user yang login.
3. Buat post lewat API (`POST http://localhost:4000/posts`, header `Authorization: Bearer <accessToken>`) dengan `status: "PUBLISHED"` → post langsung muncul di halaman publik (`/kegiatan` untuk tipe `EVENT`, `/artikel` untuk tipe `ARTICLE`).
4. Akses `/dashboard` tanpa login (cookie `refresh_token` kosong) → otomatis redirect ke `/login` (middleware Next.js).

### Build production

```bash
cd backend && npm run build && npm run start:prod
cd frontend && npm run build && npm run start
```