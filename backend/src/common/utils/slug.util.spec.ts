// TODO(nafian): Unit test untuk slugifyTitle().
// Detail tugas: docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 2".
// slug = versi judul yang aman dipakai di URL, contoh: "Halo Dunia!" → "halo-dunia"
import { describe, expect, it } from 'vitest';
import { slugifyTitle } from './slug.util.js';

describe('slugifyTitle', () => {
  // CONTOH (sudah jadi)
  it('mengubah spasi jadi tanda "-" dan huruf jadi kecil', () => {
    expect(slugifyTitle('Seminar Migas Nasional')).toBe('seminar-migas-nasional');
  });

  // TODO(nafian): lengkapi test berikut.
  it.todo('membuang tanda baca seperti "!", "?", ":"');
  it.todo('angka tetap dipertahankan (contoh: "Batch 2026")');
  it.todo('spasi berlebih di awal/akhir tidak menghasilkan "-" di ujung slug');
});
