// TODO(kiya): E2E test Events — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 4".
// Contoh lengkap cara menulis test ada di test/auth.e2e-spec.ts — tiru polanya.
// Jalankan: `npm run test:e2e` (butuh setup dari lead dulu, lihat test/helpers.ts).
//
// Cara pakai token:
//   const token = await loginAs(app, 'superAdmin');
//   const res = await request(app.getHttpServer()).get('/...').set('Authorization', `Bearer ${token}`);
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { createTestApp } from './helpers.js';

describe('Events (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('GET /events', () => {
    it.todo('bisa diakses tanpa login (200)');
    it.todo('setiap item punya field status (upcoming/current/past)');
    it.todo('?status=upcoming hanya mengembalikan event yang belum mulai');
    it.todo('GET /events/:slug dengan slug yang tidak ada mengembalikan 404');
  });

  // Kerjakan setelah Tugas 2 (pagination) selesai.
  describe('pagination', () => {
    it.todo('?status=past&page=1&limit=2 → filter status dulu, baru dipotong per halaman');
  });
});
