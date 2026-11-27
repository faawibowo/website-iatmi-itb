// Fungsi bantu untuk semua e2e test. Nafian dan Kiya cukup PAKAI fungsi di file ini, tidak perlu mengubahnya.
//
// TODO(lead): docs/tasks/Pembagian-Tugas-Tim.docx (bagian Lead) → "Setup e2e test". Sebelum file ini bisa dipakai:
//   1. Vitest (esbuild) tidak mengeluarkan decorator metadata, padahal dependency injection NestJS
//      membutuhkannya. Pasang `unplugin-swc` + `@swc/core` dan daftarkan plugin swc di
//      vitest.config.e2e.ts (dan vitest.config.ts kalau nanti ada unit test service).
//   2. Siapkan database khusus test (misal service `db-test` di docker-compose.yml + `.env.test`
//      dengan DATABASE_URL terpisah), jalankan migrate + seed sebelum test.
//   3. Tambahkan akun test untuk role `admin` dan member biasa (yang HANYA punya role `member`),
//      lalu isi TEST_ACCOUNTS di bawah.
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

/** Akun yang sudah ada di database test (dari prisma/seed.ts & prisma/seed-demo.ts). */
export const TEST_ACCOUNTS = {
  superAdmin: { email: 'superadmin@iatmi.itb.ac.id', password: 'ChangeMe123!' },
  contentCreator: { email: 'salsabila@iatmi-sm-itb.org', password: 'Member123!' },
  hr: { email: 'nadia@iatmi-sm-itb.org', password: 'Member123!' },
  // TODO(lead): akun dengan role admin dan akun member biasa belum ada di seed.
  // admin: { email: '...', password: '...' },
  // member: { email: '...', password: '...' },
} as const;

export type TestAccountName = keyof typeof TEST_ACCOUNTS;

/** Menyalakan aplikasi NestJS lengkap (sama seperti main.ts) khusus untuk test. */
export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  await app.init();
  return app;
}

/** Login sebagai salah satu akun di TEST_ACCOUNTS, mengembalikan access token. */
export async function loginAs(app: INestApplication, account: TestAccountName): Promise<string> {
  const res = await request(app.getHttpServer()).post('/auth/login').send(TEST_ACCOUNTS[account]).expect(200);
  return res.body.accessToken as string;
}
