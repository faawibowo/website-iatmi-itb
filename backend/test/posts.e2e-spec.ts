// TODO(kiya): E2E test Posts — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 4".
// Contoh lengkap cara menulis test ada di test/auth.e2e-spec.ts — tiru polanya.
// Jalankan: `npm run test:e2e` (butuh setup dari lead dulu, lihat test/helpers.ts).
//
// Cara pakai token:
//   const token = await loginAs(app, 'superAdmin');
//   const res = await request(app.getHttpServer()).get('/...').set('Authorization', `Bearer ${token}`);
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { createTestApp } from './helpers.js';

describe('Posts (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('GET /posts (publik)', () => {
    it.todo('bisa diakses tanpa login dan hanya berisi post PUBLISHED');
    it.todo('?type=ARTICLE hanya mengembalikan artikel');
    it.todo('GET /posts/:slug untuk post DRAFT mengembalikan 404');
  });

  describe('POST /posts', () => {
    it.todo('content_creator bisa membuat post (201) dan slug otomatis dibuat dari judul');
    it.todo('hr tidak punya permission post:create (403)');
    it.todo('tanpa login ditolak (401)');
  });

  describe('PATCH & DELETE /posts/:id', () => {
    it.todo('pemilik post bisa mengedit post miliknya');
    it.todo('content_creator lain TIDAK bisa mengedit post orang lain (403)');
    it.todo('super_admin bisa menghapus post siapa pun');
  });

  describe('GET /posts/mine', () => {
    it.todo('content_creator hanya melihat post miliknya sendiri');
  });

  // Kerjakan setelah Tugas 2 (pagination) selesai.
  describe('pagination', () => {
    it.todo('tanpa ?page hasilnya tetap array (tidak merusak frontend)');
    it.todo('?page=1&limit=2 mengembalikan { data, meta } dengan maksimal 2 item');
    it.todo('?limit=1000 ditolak (400)');
  });
});
