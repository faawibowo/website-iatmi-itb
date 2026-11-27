# Website IATMI SM ITB

Website organisasi IATMI SM ITB dengan dua area:

- **Publik:** home, daftar kegiatan, artikel. Bisa dibuka siapa saja.
- **Member (dashboard):** butuh login. Akses menu tergantung role: kelola post, evaluation, user, role, profil.

Spesifikasi lengkap (database, role & permission, daftar halaman, API) ada di [CLAUDE.md](./CLAUDE.md).
Pembagian tugas tim ada di [docs/tasks/Pembagian-Tugas-Tim.docx](./docs/tasks/Pembagian-Tugas-Tim.docx).

## Isi

- [Tech stack](#tech-stack)
- [Struktur folder](#struktur-folder)
- [Prasyarat](#prasyarat)
- [Setup pertama kali](#setup-pertama-kali)
- [Menjalankan sehari-hari](#menjalankan-sehari-hari)
- [Akun untuk login](#akun-untuk-login)
- [Perintah yang sering dipakai](#perintah-yang-sering-dipakai)
- [Database](#database)
- [Test](#test)
- [Troubleshooting](#troubleshooting)
- [Status fitur](#status-fitur)

---

## Tech stack

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend | NestJS, TypeScript, REST API |
| Database | PostgreSQL 16, dijalankan lewat Docker |
| ORM | Prisma: penghubung kode backend ke database |
| Auth | JWT (access token + refresh token) |
| Test | Vitest + Supertest |

Database **bukan** di Supabase atau layanan cloud lain. Setiap developer menjalankan PostgreSQL sendiri di laptop lewat Docker, jadi data tiap orang terpisah.

## Struktur folder

```
website/
├── backend/                  # NestJS REST API (port 4000)
│   ├── prisma/
│   │   ├── schema.prisma     # definisi tabel database
│   │   ├── migrations/       # riwayat perubahan tabel
│   │   ├── seed.ts           # data awal: role, permission, akun super_admin
│   │   └── seed-demo.ts      # data contoh: event, artikel, akun demo
│   ├── src/
│   │   ├── auth/             # login, refresh token, /auth/me
│   │   ├── users/ roles/ divisions/ posts/ events/ evaluations/ media/
│   │   └── common/           # decorator, guard (cek hak akses), fungsi bantu
│   ├── test/                 # e2e test
│   ├── uploads/              # file yang di-upload (tidak masuk git)
│   └── docker-compose.yml    # PostgreSQL lokal
├── frontend/                 # Next.js (port 3000)
│   ├── app/(public)/         # halaman publik: home, kegiatan, artikel, login
│   ├── app/(member)/         # halaman dashboard (butuh login)
│   ├── components/           # komponen UI
│   └── lib/                  # API client, tipe data, util
├── docs/tasks/               # dokumen pembagian tugas tim
└── CLAUDE.md                 # spesifikasi lengkap project
```

## Prasyarat

Install dulu:

| Tool | Versi | Cek dengan |
|---|---|---|
| [Node.js](https://nodejs.org) | **20 atau lebih baru** (backend butuh Node 20+) | `node -v` |
| npm | ikut terinstall bersama Node.js | `npm -v` |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | terbaru | `docker -v` |
| Git | terbaru | `git --version` |

Disarankan juga:
- **VS Code**, dengan extension *Prisma*, *ESLint*, dan *Tailwind CSS IntelliSense*
- **Postman**, **Bruno**, atau **Thunder Client** untuk mencoba API

Pastikan **Docker Desktop sudah dibuka dan statusnya running** sebelum menjalankan backend.

---

## Setup pertama kali

Cukup dilakukan sekali di setiap laptop. Butuh dua terminal: satu untuk backend, satu untuk frontend.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Isi `.env` bawaan sudah cocok untuk development lokal, tidak perlu diubah.

Nyalakan database (Docker Desktop harus sudah jalan):

```bash
npm run db:up
```

Buat tabel di database:

```bash
npm run prisma:migrate
```

Isi data awal (role, permission, divisi default, akun super_admin):

```bash
npm run prisma:seed
```

Isi data contoh (event, artikel, akun demo). Opsional, tapi **disarankan** supaya halaman tidak kosong:

```bash
npm run prisma:seed:demo
```

Jalankan backend:

```bash
npm run start:dev
```

Backend jalan di http://localhost:4000. Biarkan terminal ini tetap terbuka.

### 2. Frontend

Buka terminal kedua:

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend jalan di http://localhost:3000.

### 3. Coba

1. Buka http://localhost:3000. Halaman home, kegiatan, dan artikel harus tampil.
2. Buka http://localhost:3000/login dan login pakai akun di bagian [Akun untuk login](#akun-untuk-login).
3. Setelah login, otomatis masuk ke `/dashboard`. Menu di sidebar menyesuaikan role akun.

---

## Menjalankan sehari-hari

Setelah setup pertama, cukup:

1. Buka **Docker Desktop**. Container database otomatis ikut jalan. Kalau tidak, jalankan `npm run db:up` di folder `backend`.
2. Terminal 1: jalankan backend.
   ```bash
   cd backend
   npm run start:dev
   ```
3. Terminal 2: jalankan frontend.
   ```bash
   cd frontend
   npm run dev
   ```

Setelah `git pull`, kalau ada perubahan di `package.json` atau `prisma/`, jalankan dulu:

```bash
cd backend
npm install
npm run prisma:migrate
```

```bash
cd frontend
npm install
```

---

## Akun untuk login

Dibuat oleh perintah seed. **Hanya untuk development lokal.**

| Role | Email | Password | Dibuat oleh |
|---|---|---|---|
| super_admin | `superadmin@iatmi.itb.ac.id` | `ChangeMe123!` | `prisma:seed` |
| content_creator + member | `salsabila@iatmi-sm-itb.org` | `Member123!` | `prisma:seed:demo` |
| content_creator + member | `rafi@iatmi-sm-itb.org` | `Member123!` | `prisma:seed:demo` |
| hr + member | `nadia@iatmi-sm-itb.org` | `Member123!` | `prisma:seed:demo` |

Email dan password super_admin bisa diganti lewat env `SEED_SUPER_ADMIN_EMAIL` dan `SEED_SUPER_ADMIN_PASSWORD` sebelum menjalankan `prisma:seed`.

Registrasi tidak bisa dilakukan sendiri. Akun baru dibuat oleh admin/super_admin di menu **Kelola User**.

---

## Perintah yang sering dipakai

### Backend (di folder `backend/`)

| Perintah | Fungsi |
|---|---|
| `npm run start:dev` | Jalankan backend, otomatis restart saat file disimpan |
| `npm run build` | Compile ke folder `dist/` |
| `npm run start:prod` | Jalankan hasil build |
| `npm run lint` | Cek kualitas kode |
| `npm test` | Jalankan unit test |
| `npm run test:watch` | Unit test, otomatis jalan ulang saat file disimpan |
| `npm run test:e2e` | Jalankan e2e test (lihat [Test](#test)) |
| `npm run db:up` | Nyalakan database PostgreSQL (Docker) |
| `npm run prisma:migrate` | Terapkan perubahan `schema.prisma` ke database |
| `npm run prisma:seed` | Isi data awal |
| `npm run prisma:seed:demo` | Isi data contoh |
| `npx prisma studio` | Buka tampilan tabel database di browser (http://localhost:5555) |

### Frontend (di folder `frontend/`)

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan frontend mode development |
| `npm run build` | Build untuk production |
| `npm run start` | Jalankan hasil build |
| `npm run lint` | Cek kualitas kode |
| `npx tsc --noEmit` | Cek error TypeScript |

### Sebelum bikin Pull Request

```bash
cd backend
npm run build
npm run lint
npm test
```

```bash
cd frontend
npx tsc --noEmit
npm run lint
```

---

## Database

- **Lihat isi tabel:** jalankan `npx prisma studio` di folder `backend`, lalu buka http://localhost:5555. Paling mudah untuk mengecek data tanpa SQL.
- **Ubah struktur tabel:** edit `backend/prisma/schema.prisma`, lalu jalankan `npm run prisma:migrate`. Prisma akan meminta nama migration, misalnya `tambah-kolom-x`. Commit folder `prisma/migrations/` yang baru dibuat.
- **Reset database** (hapus semua data, buat ulang tabel, lalu jalankan seed):
  ```bash
  cd backend
  npx prisma migrate reset
  npm run prisma:seed:demo
  ```
  ⚠️ Semua data di database lokal kamu akan hilang. Data orang lain tidak terpengaruh.
- **Matikan database:** `docker compose down` di folder `backend`. Data tetap tersimpan di Docker volume `iatmi_pgdata`.
- **File upload** (gambar post) tersimpan di `backend/uploads/` dan bisa diakses di `http://localhost:4000/uploads/<nama-file>`.

---

## Test

| Jenis | Perintah | Butuh database? | Status |
|---|---|---|---|
| Unit test | `npm test` | Tidak | Siap dipakai |
| E2E test | `npm run test:e2e` | Ya | Belum bisa jalan, masih menunggu setup dari Lead |

- Unit test: file `*.spec.ts` di dalam `backend/src/`
- E2E test: file `*.e2e-spec.ts` di `backend/test/`

---

## Troubleshooting

| Masalah | Penyebab & solusi |
|---|---|
| `Can't reach database server at localhost:5432` | Database belum jalan. Buka Docker Desktop, lalu `npm run db:up` di folder `backend`. |
| `Cannot connect to the Docker daemon` | Docker Desktop belum dibuka. Buka aplikasinya dan tunggu sampai statusnya running. |
| `port 5432 is already allocated` | Ada PostgreSQL lain yang sudah jalan di laptop. Matikan PostgreSQL lain itu, atau ganti port di `docker-compose.yml` (misal `'5433:5432'`) dan di `DATABASE_URL` pada `.env`. |
| `secretOrPrivateKey must have a value` saat login | `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` di `backend/.env` kosong. Salin ulang dari `.env.example`. |
| Login gagal "Invalid credentials" | Seed belum dijalankan (`npm run prisma:seed`), atau salah email/password. |
| Halaman publik kosong / "Belum ada kegiatan" | Backend mati, atau data contoh belum di-seed (`npm run prisma:seed:demo`). |
| Error CORS di console browser | Pastikan `FRONTEND_URL` di `backend/.env` sesuai alamat frontend, lalu restart backend. |
| `findUniqueOrThrow` error saat `prisma:seed:demo` | `prisma:seed` belum dijalankan. Jalankan `prisma:seed` dulu, baru `prisma:seed:demo`. Keduanya aman dijalankan berulang kali. |
| Error aneh setelah `git pull` | Jalankan `npm install` di kedua folder dan `npm run prisma:migrate` di backend. |
| Port 3000 / 4000 sudah dipakai | Matikan proses lain di port itu. Next.js otomatis pindah ke 3001; backend tetap bisa diakses karena semua alamat `localhost` diizinkan untuk development. |

---

## Status fitur

**Sudah jalan dan tersambung ke backend:**
- Login, logout, dan refresh token otomatis
- Proteksi halaman `/dashboard/*` (redirect ke login kalau belum login)
- Halaman publik: home, kegiatan (filter current/upcoming/past), artikel, dan halaman detailnya
- Kelola user: daftar, buat akun, edit, atur role dan divisi

**Tampilan sudah ada, tapi data masih contoh (mock):**
- Dashboard overview, kelola post, evaluation, roles & permissions, profil

**Belum ada:**
- Halaman kelola divisi, pagination, upload foto profil, dokumentasi API (Swagger)

Detail siapa mengerjakan apa ada di [docs/tasks/Pembagian-Tugas-Tim.docx](./docs/tasks/Pembagian-Tugas-Tim.docx). Lokasi kode yang perlu dikerjakan ditandai `TODO(<nama>)`:

```bash
grep -rn "TODO(" backend/src backend/test frontend/app frontend/components
```
