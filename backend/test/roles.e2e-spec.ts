// TODO(nafian): E2E test Roles — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 3".
// Contoh lengkap cara menulis test ada di test/auth.e2e-spec.ts — tiru polanya.
// Jalankan: `npm run test:e2e` (butuh setup dari lead dulu, lihat test/helpers.ts).
//
// Cara pakai token:
//   const token = await loginAs(app, 'superAdmin');
//   const res = await request(app.getHttpServer()).get('/...').set('Authorization', `Bearer ${token}`);
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { createTestApp } from './helpers.js';

describe('Roles (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('GET /roles & GET /permissions', () => {
    it.todo('super_admin bisa melihat daftar role, termasuk 5 role bawaan');
    it.todo('super_admin bisa melihat daftar permission');
    it.todo('hr ditolak (403)');
  });

  describe('POST /roles & PATCH /roles/:id', () => {
    it.todo('super_admin bisa membuat role baru dengan permissionNames');
    it.todo('super_admin bisa mengubah permission sebuah role');
    it.todo('content_creator ditolak (403)');
  });
});
