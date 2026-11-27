// TODO(nafian): E2E test Users — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 3".
// Contoh lengkap cara menulis test ada di test/auth.e2e-spec.ts — tiru polanya.
// Jalankan: `npm run test:e2e` (butuh setup dari lead dulu, lihat test/helpers.ts).
//
// Cara pakai token:
//   const token = await loginAs(app, 'superAdmin');
//   const res = await request(app.getHttpServer()).get('/...').set('Authorization', `Bearer ${token}`);
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { createTestApp } from './helpers.js';

describe('Users (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('GET /users', () => {
    it.todo('super_admin bisa melihat daftar user (200, hasilnya array)');
    it.todo('content_creator ditolak (403)');
    it.todo('tanpa login ditolak (401)');
  });

  describe('POST /users', () => {
    it.todo('super_admin bisa membuat user baru (201) dan user baru otomatis punya role "member"');
    it.todo('email yang sudah terdaftar ditolak');
    it.todo('password kurang dari 8 karakter ditolak (400)');
    it.todo('hr tidak boleh membuat user (403)');
  });

  describe('GET /users/:id & PATCH /users/:id', () => {
    it.todo('user biasa bisa melihat datanya sendiri (200)');
    it.todo('user biasa TIDAK bisa melihat data user lain (403)');
    it.todo('user biasa mengubah dirinya sendiri: hanya name/phone/avatarUrl yang berubah');
  });

  describe('POST /users/:id/roles & DELETE /users/:id/roles/:roleId', () => {
    it.todo('super_admin bisa memberi role ke user');
    it.todo('super_admin bisa mencabut role dari user');
    it.todo('selain super_admin ditolak (403)');
  });
});
