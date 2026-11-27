// TODO(nafian): E2E test modul auth — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 3".
// Jalankan: `npm run test:e2e` (butuh setup dari lead dulu, lihat test/helpers.ts).
//
// Pola setiap test: kirim request → cek status → cek isi respons.
//   const res = await request(server).post('/auth/login').send({...});
//   expect(res.status).toBe(200);
//   expect(res.body.accessToken).toBeDefined();
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, loginAs, TEST_ACCOUNTS } from './helpers.js';

describe('Auth (e2e)', () => {
  let app: INestApplication;

  // Dijalankan sekali sebelum semua test: nyalakan aplikasi.
  beforeAll(async () => {
    app = await createTestApp();
  });

  // Dijalankan sekali setelah semua test: matikan aplikasi.
  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/login', () => {
    // CONTOH 1 (sudah jadi): login berhasil
    it('login dengan email & password benar mengembalikan accessToken dan refreshToken', async () => {
      const res = await request(app.getHttpServer()).post('/auth/login').send(TEST_ACCOUNTS.superAdmin);

      expect(res.status).toBe(200);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.refreshToken).toBeDefined();
      expect(res.body.user.email).toBe(TEST_ACCOUNTS.superAdmin.email);
    });

    // CONTOH 2 (sudah jadi): login gagal
    it('password salah ditolak dengan 401', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: TEST_ACCOUNTS.superAdmin.email, password: 'password-salah' });

      expect(res.status).toBe(401);
    });

    // TODO(nafian): lengkapi
    it.todo('email yang tidak terdaftar ditolak dengan 401');
    it.todo('body tanpa field password ditolak dengan 400 (validasi DTO)');
  });

  describe('GET /auth/me', () => {
    // CONTOH 3 (sudah jadi): memakai token dari loginAs()
    it('mengembalikan data user yang sedang login', async () => {
      const token = await loginAs(app, 'superAdmin');

      const res = await request(app.getHttpServer()).get('/auth/me').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.roles).toContain('super_admin');
    });

    // TODO(nafian): lengkapi
    it.todo('tanpa header Authorization ditolak dengan 401');
    it.todo('dengan token asal-asalan ("Bearer abc") ditolak dengan 401');
  });

  describe('POST /auth/refresh & /auth/logout', () => {
    // TODO(nafian): lengkapi. Petunjuk: login dulu, ambil res.body.refreshToken,
    // lalu kirim { refreshToken } ke endpoint ini.
    it.todo('refreshToken valid menghasilkan accessToken baru');
    it.todo('refreshToken yang sama tidak bisa dipakai dua kali (kedua kalinya 401)');
    it.todo('setelah logout, refreshToken tidak bisa dipakai lagi (401)');
  });
});
