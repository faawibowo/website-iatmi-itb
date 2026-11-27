// TODO(kiya): E2E test Evaluations — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 4".
// Contoh lengkap cara menulis test ada di test/auth.e2e-spec.ts — tiru polanya.
// Jalankan: `npm run test:e2e` (butuh setup dari lead dulu, lihat test/helpers.ts).
//
// Cara pakai token:
//   const token = await loginAs(app, 'superAdmin');
//   const res = await request(app.getHttpServer()).get('/...').set('Authorization', `Bearer ${token}`);
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { createTestApp } from './helpers.js';

describe('Evaluations (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('POST /evaluations', () => {
    it.todo('hr bisa membuat evaluation untuk member (201)');
    it.todo('content_creator ditolak (403)');
    it.todo('score di luar batas yang diizinkan DTO ditolak (400)');
  });

  describe('GET /evaluations', () => {
    it.todo('hr melihat semua evaluation');
    it.todo('member biasa hanya melihat evaluation miliknya sendiri');
  });

  describe('GET /evaluations/:id', () => {
    it.todo('member pemilik evaluation bisa melihat detailnya (200)');
    it.todo('member lain tidak bisa melihat evaluation orang lain (403)');
    it.todo('id yang tidak ada mengembalikan 404');
  });

  describe('PATCH /evaluations/:id', () => {
    it.todo('hr yang membuat evaluation bisa mengeditnya');
    it.todo('hr lain (bukan pembuatnya) tidak bisa mengedit (403)');
  });
});
