// TODO(kiya): DTO query string untuk pagination: `?page=2&limit=9`
// Detail tugas: docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 2".
//
// Query string dari URL selalu berupa teks ("2"), jadi perlu diubah ke angka
// dengan @Type(() => Number) dari 'class-transformer' sebelum divalidasi.
//
// Yang dibutuhkan:
//   - page  → opsional, angka bulat, minimal 1
//   - limit → opsional, angka bulat, minimal 1, maksimal 50 (supaya orang tidak minta 1 juta data sekaligus)
//
// Contoh satu field (hapus komentar lalu lengkapi):
//
//   import { Type } from 'class-transformer';
//   import { IsInt, IsOptional, Max, Min } from 'class-validator';
//
//   export class PaginationQueryDto {
//     @IsOptional()
//     @Type(() => Number)
//     @IsInt()
//     @Min(1)
//     page?: number;
//
//     // TODO: field limit (Min 1, Max 50)
//   }
//
// Bentuk respons yang disepakati dengan Rafli (lihat docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya)):
//   - TANPA ?page  → tetap kembalikan array seperti sekarang (supaya frontend yang sudah ada tidak rusak)
//   - DENGAN ?page → kembalikan { data: [...], meta: { page, limit, total, totalPages } }

export class PaginationQueryDto {}
