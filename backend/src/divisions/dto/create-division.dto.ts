// TODO(nafian): Lengkapi DTO untuk POST /divisions.
// Detail tugas: docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 1".
//
// DTO (Data Transfer Object) = "aturan bentuk data" yang boleh dikirim client.
// NestJS otomatis menolak request (400 Bad Request) kalau body tidak sesuai aturan ini.
// Mirip dataclass/pydantic di Python.
//
// Contoh yang bisa ditiru: src/roles/dto/create-role.dto.ts
//
// Yang dibutuhkan:
//   - name        → wajib, string, tidak boleh kosong      (@IsString(), @IsNotEmpty())
//   - description → opsional, string                       (@IsOptional(), @IsString())
//
// Contoh satu field (hapus komentar lalu lengkapi):
//
//   import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
//
//   export class CreateDivisionDto {
//     @IsString()
//     @IsNotEmpty()
//     name!: string;
//
//     // TODO: field description
//   }

export class CreateDivisionDto {}
