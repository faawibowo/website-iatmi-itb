// TODO(nafian): Unit test untuk parseDurationToSeconds().
// Detail tugas: docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 2".
// Fungsi ini dipakai untuk membaca env JWT_ACCESS_EXPIRES ("15m") dan JWT_REFRESH_EXPIRES ("7d").
import { describe, expect, it } from 'vitest';
import { parseDurationToSeconds } from './duration.util.js';

describe('parseDurationToSeconds', () => {
  // CONTOH (sudah jadi)
  it('"15m" = 900 detik', () => {
    expect(parseDurationToSeconds('15m')).toBe(900);
  });

  // CONTOH untuk kasus error: pakai `expect(() => ...).toThrow()`
  it('melempar error untuk format yang tidak dikenal', () => {
    expect(() => parseDurationToSeconds('abc')).toThrow();
  });

  // TODO(nafian): lengkapi test berikut.
  it.todo('"30s" = 30 detik');
  it.todo('"2h" = 7200 detik');
  it.todo('"7d" = 604800 detik');
  it.todo('angka polos "120" dibaca sebagai 120 detik');
  it.todo('spasi di awal/akhir diabaikan (" 15m ")');
});
