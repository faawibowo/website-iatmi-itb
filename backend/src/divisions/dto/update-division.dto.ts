// TODO(nafian): Lengkapi DTO untuk PATCH /divisions/:id.
// Detail tugas: docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 1".
//
// Bedanya dengan CreateDivisionDto: di sini SEMUA field opsional,
// karena saat edit user boleh hanya mengubah sebagian field.
//
// Contoh yang bisa ditiru: src/roles/dto/update-role.dto.ts
//
// Yang dibutuhkan:
//   - name        → opsional, string, kalau dikirim tidak boleh kosong
//   - description → opsional, string

export class UpdateDivisionDto {}
