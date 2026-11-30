# Tugas Rafli — Rincian & Urutan Kerja

> Sumber: `pembagian tugas.pdf` (bagian **Rafli**, **Lead**, **Kiya**, **Nafian**, **Ringkasan**), dicocokkan dengan kondisi repo per 30 Nov 2026 (commit `8b787c5`).

**Fokus:** menyambungkan seluruh dashboard (frontend) ke backend + jadi rujukan/reviewer frontend untuk Nafian & Kiya.

Cari lokasi kerja di kode:

```bash
grep -rn "TODO(rafli)" frontend/app frontend/components
```

Saat ini ada 6 penanda:

| File | Isi TODO |
|---|---|
| `frontend/app/(member)/dashboard/posts/page.tsx` | GET `/posts/mine` + DELETE `/posts/:id` |
| `frontend/app/(member)/dashboard/posts/new/page.tsx` | POST `/posts` + upload media + field event |
| `frontend/app/(member)/dashboard/posts/[id]/edit/page.tsx` | load post, PATCH/DELETE, kelola media |
| `frontend/app/(member)/dashboard/roles/page.tsx` | GET roles/permissions, POST/PATCH roles |
| `frontend/app/(member)/dashboard/profile/page.tsx` | `/auth/me`, PATCH `/users/:id`, upload avatar |
| `frontend/app/(member)/dashboard/evaluations/new/page.tsx` | dropdown member, POST `/evaluations` |

---

## Standar wajib (berlaku untuk semua halaman)

- Ambil data: `useApiQuery` dari `frontend/lib/api.ts` (bukan `apiFetch` + `useEffect` + `useState`).
- Kirim data / upload FormData: `useApi()` → `api.get`, `api.post`, `api.patch`, `api.del`.
- Error: `toastApiError(err, "pesan")`. 401 & 403 sudah ditangani otomatis (403 → `/403`).
- Loading/error UI: `TableSkeleton`, `CardGridSkeleton`, `FormSkeleton`, `ErrorState` dari `components/shared/loading-states.tsx`.
- Acuan pola: `app/(member)/dashboard/users/page.tsx` dan `users/[id]/page.tsx`. Adapter tipe ada di `lib/api-types.ts` (`ApiPost`, `ApiRole`, `ApiPermission` + adapter-nya).
- Kontrak API: CLAUDE.md bagian 8 (dan Swagger `http://localhost:4000/docs` setelah Kiya Tugas 1 selesai).

## Aturan kerja

- 1 tugas = 1 branch = 1 PR. Nama branch misal `rafli/posts-list`, `rafli/roles`, `rafli/profile`.
- Sebelum PR: `npx tsc --noEmit` dan `npm run lint` di `frontend/` lulus.
- PR yang mengubah tampilan wajib ada screenshot (desktop + mobile).
- Jangan merge PR sendiri — di-review Lead.

---

## A. BISA DIKERJAKAN SEKARANG

Semua endpoint di bawah sudah ada dan jalan di backend (sudah dicek di controller).

### 1. Posts — list (`dashboard/posts/page.tsx`) ✅ siap
- [ ] `GET /posts/mine` (admin otomatis lihat semua post).
- [ ] Kolom: judul, tipe, status badge, tanggal. Aksi: edit, hapus.
- [ ] Hapus pakai `ConfirmDeleteDialog` → `DELETE /posts/:id`.
- [ ] Search + filter tipe/status di sisi client.
- [ ] Empty state, skeleton, error state.
- [ ] Hapus import mock data dari halaman ini.

### 2. Posts — create (`dashboard/posts/new/page.tsx`) ✅ siap
- [ ] `POST /posts`. Field sesuai `backend/src/posts/dto/create-post.dto.ts`: `type`, `title`, `content`, `status`; khusus `EVENT`: `startDate`, `endDate`, `location` (field event hanya muncul kalau tipe = EVENT).
- [ ] Tombol **"Simpan sebagai Draft"** (outline) + **"Publish"** (solid) berdampingan.
- [ ] Validasi `react-hook-form` + `zod`.
- [ ] Upload media: `POST /posts/:id/media` (multipart, field `files`, maks 10). Alur: create post dulu → upload media ke id hasil create. Preview gambar sebelum upload.

### 3. Posts — edit (`dashboard/posts/[id]/edit/page.tsx`) ⚠️ sebagian
Yang bisa sekarang:
- [ ] Load post: **sementara** ambil dari `GET /posts/mine` lalu cari berdasarkan `id` (karena `GET /posts/:slug` hanya untuk PUBLISHED).
- [ ] Simpan `PATCH /posts/:id`, hapus `DELETE /posts/:id`.
- [ ] Tambah media baru via `POST /posts/:id/media`.
- [ ] Hak akses: kalau backend balas 403 → arahkan ke `/403` (otomatis lewat standar).

Yang nunggu → lihat bagian B.

### 4. Roles (`dashboard/roles/page.tsx`, khusus super_admin) ✅ siap
- [ ] `GET /roles` + `GET /permissions` (adapter `apiRoleToRole` sudah ada).
- [ ] Buat role: `POST /roles` body `{ name, description, permissionNames }`.
- [ ] Matriks **role × permission** berisi checkbox → simpan `PATCH /roles/:id` dengan `permissionNames`.
- [ ] Role `super_admin` read-only di UI (biar tidak ada yang mengunci dirinya sendiri).

### 5. Profile (`dashboard/profile/page.tsx`) ⚠️ sebagian
Yang bisa sekarang:
- [ ] Load dari `/auth/me` atau `GET /users/:id` (id sendiri).
- [ ] Simpan `PATCH /users/:id` — untuk non-admin backend hanya menerima `name`, `phone`, `avatarUrl`.

Yang nunggu → upload foto profil (bagian B).

### 6. Form evaluation (`dashboard/evaluations/new/page.tsx`) ⚠️ sebagian
Yang bisa sekarang:
- [ ] Form: member, period (mis. `2026-Semester-1`), score (0–100), notes (textarea besar), status (DRAFT/SUBMITTED). Lihat `backend/src/evaluations/dto/create-evaluation.dto.ts`.
- [ ] Submit `POST /evaluations`.
- [ ] Dropdown member dari `GET /users` — **sudah jalan untuk super_admin**, jadi bisa dites dulu pakai akun super_admin.

Yang nunggu → akses daftar member untuk role `hr` (bagian B).

### 7. Mentoring & review (bisa langsung dijadwalkan)
- [ ] Sesi ±30 menit dengan **Nafian**: jelaskan cara kerja `dashboard/users/page.tsx` (dia meniru 1:1 untuk halaman Divisi, Tugas 4).
- [ ] Sesi ±30 menit dengan **Kiya**: jelaskan halaman users yang sama (untuk Tugas 5 & 6 — halaman evaluations).
- [ ] Jadi tempat bertanya frontend ("buntu >1–2 jam? frontend ke Rafli").
- [ ] Review PR frontend Nafian (Tugas 4) dan Kiya (Tugas 5 & 6).

**Urutan yang disarankan:** Posts list → Posts create → Roles → Profile (tanpa avatar) → Form evaluation (tes pakai super_admin) → Posts edit (bagian yang bisa). Jadwalkan sesi mentoring di awal karena Nafian & Kiya butuh itu sebelum mulai FE mereka.

---

## B. NANTI — menunggu orang lain

| Bagian | Nunggu apa | Dari siapa | Setelah siap, kerjakan |
|---|---|---|---|
| Profile — **foto profil** | Endpoint `POST /users/:id/avatar` (multipart, field `file`, maks 2 MB, harus gambar) | **Kiya Tugas 3** (Kiya akan kabari setelah PR di-merge) | Tombol upload foto → setelah sukses, refresh data user di `AuthProvider` supaya avatar di topbar ikut berubah |
| Form evaluation — **dropdown member untuk role `hr`** | `GET /users` saat ini cuma `admin`/`super_admin`; perlu izin untuk `hr` atau endpoint ringan daftar member | **Lead** (bagian "Backend yang ditunggu Rafli") | Ganti sumber dropdown ke endpoint baru (kalau Lead bikin endpoint terpisah); tes login sebagai HR (`nadia@iatmi-sm-itb.org`, butuh `prisma:seed:demo`) |
| Posts edit — **load 1 post by id** | Endpoint mis. `GET /posts/:id/edit` | **Lead** | Ganti workaround "cari di `/posts/mine`" dengan endpoint ini |
| Posts edit — **hapus & urutkan media** | Endpoint hapus/urutkan media post (belum ada di backend) | **Lead** | Tombol hapus per gambar + drag/urut gambar |
| **Edit evaluation** (`PATCH /evaluations/:id`, khusus HR pembuat & super_admin) | Halaman detail evaluation tersambung | **Kiya Tugas 6** | Tambah fitur edit di halaman detail. **Koordinasi dengan Kiya** supaya tidak mengedit file yang sama bersamaan |
| Swagger (opsional, bantu kerja) | `http://localhost:4000/docs` | **Kiya Tugas 1** | Pakai untuk cek bentuk request/response |

### Catatan perubahan dari dokumen
- Pekerjaan frontend berikut **sudah dipindah dari Rafli ke Lead** — tidak perlu dikerjakan: dashboard overview (`dashboard/page.tsx`), pagination `/kegiatan` & `/artikel`, divisi di home, tabel → card list di mobile, dan penghapusan `lib/mock-data.ts`.
- Halaman list & detail evaluation dikerjakan **Kiya** — tugasmu di sana hanya mentoring + review.
- Kalau perilaku API beda dengan CLAUDE.md, jangan diakali di frontend — laporkan ke Lead.

---

## Checklist cepat

**Sekarang**
- [ ] Jadwalkan sesi 30 menit dengan Nafian & Kiya (non-kode, dilakukan sendiri)
- [x] Posts list
- [x] Posts create + upload media
- [x] Roles
- [x] Profile (tanpa avatar)
- [x] Form evaluation (tes dengan super_admin; HR melihat pesan "menunggu backend")
- [x] Posts edit (load via `/posts/mine`, PATCH/DELETE, tambah media)
- [x] Bonus: gambar upload (`/uploads/*`) di halaman publik & avatar sekarang diarahkan ke host backend (`resolveMediaUrl` + `next.config.mjs`)

**Nanti**
- [ ] Upload avatar ← Kiya Tugas 3
- [ ] Dropdown member untuk HR ← Lead
- [ ] Posts edit: endpoint by id ← Lead
- [ ] Posts edit: hapus/urut media ← Lead
- [ ] Edit evaluation di halaman detail ← Kiya Tugas 6
- [ ] Review PR FE Nafian (Tugas 4) & Kiya (Tugas 5, 6)
