import { join } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads/' });

  const configuredFrontendUrl = config.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
  app.enableCors({
    origin: (origin, callback) => {
      // Next.js falls back to 3001, 3002, ... when the configured port is
      // already taken (common in local dev with multiple running servers),
      // so accept any localhost/127.0.0.1 origin in addition to the
      // configured FRONTEND_URL rather than hard-failing CORS in that case.
      const isLocalhostDev = origin && /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
      if (!origin || origin === configuredFrontendUrl || isLocalhostDev) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true,
  });

  // TODO(kiya): Pasang dokumentasi API Swagger di http://localhost:4000/docs
  // Detail tugas: docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 1".
  //   1. Install: `npm install @nestjs/swagger` (pilih versi yang cocok dengan @nestjs/core di package.json)
  //   2. Import di atas file ini:
  //        import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
  //   3. Hapus komentar blok di bawah ini:
  //
  // const swaggerConfig = new DocumentBuilder()
  //   .setTitle('IATMI SM ITB API')
  //   .setDescription('REST API website IATMI SM ITB')
  //   .setVersion('1.0')
  //   .addBearerAuth() // supaya bisa isi access token di tombol "Authorize"
  //   .build();
  // const document = SwaggerModule.createDocument(app, swaggerConfig);
  // SwaggerModule.setup('docs', app, document);

  await app.listen(config.get<string>('PORT') ?? 4000);
}
await bootstrap();
