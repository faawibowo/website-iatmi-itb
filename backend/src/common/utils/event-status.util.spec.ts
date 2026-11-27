// TODO(nafian): Unit test untuk computeEventStatus().
// Detail tugas: docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 2".
// Jalankan: `npm test` (atau `npm run test:watch` supaya otomatis jalan ulang tiap file disimpan).
//
// Pola setiap test selalu sama (mirip `assert` di Python):
//   1. Siapkan input   → tanggal mulai, tanggal selesai, dan "sekarang"
//   2. Panggil fungsi  → computeEventStatus(...)
//   3. Cek hasilnya    → expect(hasil).toBe('...')
import { describe, expect, it } from 'vitest';
import { computeEventStatus } from './event-status.util.js';

describe('computeEventStatus', () => {
  // CONTOH (sudah jadi) — tiru pola ini untuk test lainnya.
  it('mengembalikan "upcoming" kalau event belum mulai', () => {
    const start = new Date('2026-12-10T09:00:00Z');
    const end = new Date('2026-12-10T17:00:00Z');
    const now = new Date('2026-12-01T00:00:00Z'); // sebelum start

    expect(computeEventStatus(start, end, now)).toBe('upcoming');
  });

  // TODO(nafian): ganti setiap `it.todo` di bawah jadi `it(...)` lengkap seperti contoh di atas.
  it.todo('mengembalikan "current" kalau sekarang ada di antara start dan end');
  it.todo('mengembalikan "past" kalau event sudah selesai');
  it.todo('event tanpa endDate dianggap berlangsung 1 hari penuh sejak startDate (masih "current" 23 jam setelah start)');
  it.todo('event tanpa endDate jadi "past" lebih dari 24 jam setelah startDate');
  it.todo('tepat di detik startDate statusnya "current" (bukan "upcoming")');
});
