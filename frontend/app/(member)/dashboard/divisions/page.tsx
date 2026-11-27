"use client";

// TODO(nafian): Halaman kelola divisi — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 4".
//
// Halaman ini sengaja dibuat setengah jadi. Contoh lengkap yang bisa ditiru hampir 1:1:
//   app/(member)/dashboard/users/page.tsx  (ambil data, tabel, dialog tambah, toast)
// Cara memanggil backend: lihat komentar di atas lib/api.ts (useApiQuery, useApi, toastApiError).
//
// Langkah:
//   [x] 1. Ambil data GET /divisions → sudah dicontohkan di bawah pakai useApiQuery
//   [ ] 2. Tampilkan tabel: kolom Nama, Deskripsi, Aksi (lihat komentar di bagian render)
//   [ ] 3. Dialog "+ Tambah Divisi": form name + description → api.post("/divisions", {...}), lalu reload()
//   [ ] 4. Tombol edit per baris → api.patch(`/divisions/${id}`, {...}) (boleh pakai Dialog yang sama)
//   [ ] 5. Tombol hapus per baris → konfirmasi dulu pakai ConfirmDeleteDialog
//          (components/shared/confirm-delete-dialog.tsx), lalu api.del(`/divisions/${id}`)
//   [ ] 6. Tambahkan menu "Divisi" di components/layout/dashboard-sidebar.tsx (role admin & super_admin)
//
// Pola untuk langkah 3–5:
//   try {
//     await api.post("/divisions", { name, description: description || undefined });
//     toast.success("Divisi berhasil ditambahkan.");
//     reload();
//   } catch (err) {
//     toastApiError(err, "Gagal menambahkan divisi.");
//   }

import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states";
import { useApiQuery } from "@/lib/api";
import type { Division } from "@/lib/types";

export default function DivisionsPage() {
  // TODO(nafian): untuk langkah 3–5 tambahkan `const api = useApi();` dan import toast + toastApiError.
  const { data: divisions, error, isLoading, reload } = useApiQuery<Division[]>("/divisions");

  return (
    <div>
      <PageHeader
        title="Kelola Divisi"
        description="Tambah, ubah, dan hapus divisi IATMI SM ITB."
      />

      {/* TODO(nafian): langkah 3 — tombol "+ Tambah Divisi" + Dialog di sini */}

      {isLoading && !divisions ? (
        <TableSkeleton columns={3} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !divisions || divisions.length === 0 ? (
        <EmptyState
          title="Belum ada divisi"
          description="Tambahkan divisi pertama untuk mulai mengelompokkan anggota."
        />
      ) : (
        // TODO(nafian): langkah 2 — ganti <ul> sederhana ini dengan <Table>
        // seperti di halaman users, plus tombol edit & hapus per baris.
        <ul className="space-y-2">
          {divisions.map((division) => (
            <li key={division.id}>{division.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
