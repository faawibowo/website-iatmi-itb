# Website IATMI SM ITB: Frontend

Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui.

Cara setup, menjalankan, akun login, dan troubleshooting ada di [README utama](../README.md).

## Ringkas

```bash
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                        # http://localhost:3000
```

Backend harus jalan di `NEXT_PUBLIC_API_URL` supaya login dan data tampil. Kalau backend mati, halaman publik tetap tampil dengan empty state.

## Struktur

| Folder | Isi |
|---|---|
| `app/(public)/` | Halaman publik: home, kegiatan, artikel, login |
| `app/(member)/dashboard/` | Halaman dashboard, butuh login |
| `app/api/auth/` | Route login/refresh/logout yang menyimpan refresh token di cookie httpOnly |
| `middleware.ts` | Redirect ke `/login` kalau buka `/dashboard/*` tanpa login |
| `components/ui/` | Komponen dasar shadcn/ui |
| `components/shared/` | Komponen yang dipakai ulang (card, badge, empty state, dll) |
| `lib/api-client.ts` | `useApiClient()`: panggil API backend dengan token login (dipakai di dashboard) |
| `lib/public-api.ts` | Ambil data untuk halaman publik |
| `lib/api-types.ts` | Tipe respons API dan fungsi pengubah ke tipe tampilan |
| `lib/mock-data.ts` | Data contoh sementara; dihapus setelah semua halaman tersambung ke backend |

## Standar memanggil backend (wajib untuk halaman dashboard)

Semua halaman dashboard memakai helper yang sama supaya loading, error, dan hak akses ditangani dengan cara yang sama. Jangan panggil `fetch` atau `useApiClient` langsung dari halaman.

| Kebutuhan | Pakai | Dari |
|---|---|---|
| Ambil data saat halaman dibuka | `useApiQuery<T>(path)` → `{ data, error, isLoading, reload }` | `lib/api.ts` |
| Kirim data (create, update, delete, upload) | `const api = useApi()` → `api.get / post / patch / del` | `lib/api.ts` |
| Tampilkan error setelah aksi gagal | `toastApiError(err, "pesan cadangan")` | `lib/api.ts` |
| Tampilan saat loading | `TableSkeleton`, `CardGridSkeleton`, `FormSkeleton` | `components/shared/loading-states.tsx` |
| Tampilan saat data gagal dimuat | `<ErrorState error={error} onRetry={reload} />` | `components/shared/loading-states.tsx` |
| Notifikasi sukses | `toast.success("...")` | `sonner` |

Yang ditangani otomatis oleh `useApi` / `useApiQuery`:
- Header `Authorization` dan refresh token sekali kalau dapat 401
- Sesi habis (401 setelah refresh gagal) → diarahkan ke `/login`
- Tidak punya akses (403) → diarahkan ke `/403`, tanpa toast
- Pesan error dari backend (termasuk daftar error validasi DTO) → `error.message` dalam Bahasa yang dikirim backend
- Backend mati → `ApiError` dengan `status` 0 dan pesan "Tidak bisa terhubung ke server"
- Body berupa object dikirim sebagai JSON; body berupa `FormData` dikirim sebagai upload file

Pola lengkap satu halaman:

```tsx
const api = useApi();
const { data, error, isLoading, reload } = useApiQuery<ApiRole[]>("/roles");

async function handleCreate() {
  try {
    await api.post("/roles", { name, permissionNames });
    toast.success("Role berhasil dibuat.");
    reload();
  } catch (err) {
    toastApiError(err, "Gagal membuat role.");
  }
}

if (isLoading && !data) return <TableSkeleton columns={4} />;
if (error) return <ErrorState error={error} onRetry={reload} />;
if (!data?.length) return <EmptyState title="Belum ada role" />;
// ...render tabel
```

Halaman yang sudah memakai standar ini dan bisa ditiru:
- `app/(member)/dashboard/users/page.tsx`: daftar + dialog tambah
- `app/(member)/dashboard/users/[id]/page.tsx`: detail + edit + 404 + beberapa query sekaligus
