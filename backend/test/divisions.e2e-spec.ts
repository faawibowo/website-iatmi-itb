// TODO(nafian): E2E test Divisions — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 3".
// Contoh lengkap cara menulis test ada di test/auth.e2e-spec.ts — tiru polanya.
// Jalankan: `npm run test:e2e` (butuh setup dari lead dulu, lihat test/helpers.ts).
//
// Cara pakai token:
//   const token = await loginAs(app, 'superAdmin');
//   const res = await request(app.getHttpServer()).get('/...').set('Authorization', `Bearer ${token}`);
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { createTestApp } from './helpers.js';

describe('Divisions (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  // Kerjakan SETELAH Tugas 1 (divisi jadi publik + DTO) selesai.
  describe('GET /divisions', () => {
    it.todo('bisa diakses tanpa login (200)');
    it.todo('GET /divisions/:id dengan id yang tidak ada mengembalikan 404');
  });

  describe('POST /divisions', () => {
    it.todo('super_admin bisa membuat divisi (201)');
    it.todo('body tanpa name ditolak (400) — membuktikan DTO bekerja');
    it.todo('field asing (misal { name, warna: "merah" }) ditolak (400)');
    it.todo('content_creator ditolak (403)');
  });

  describe('PATCH & DELETE /divisions/:id', () => {
    it.todo('super_admin bisa mengubah nama divisi');
    it.todo('super_admin bisa menghapus divisi, lalu GET-nya jadi 404');
  });
});
