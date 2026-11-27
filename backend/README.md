# IATMI ITB — Backend

NestJS + Prisma + PostgreSQL REST API for the IATMI ITB website. See `../CLAUDE.md` at the repo root for the full spec (schema, roles/permissions, endpoints).

## Setup

```bash
npm install
cp .env.example .env   # adjust DATABASE_URL / secrets as needed

# Start Postgres locally via Docker
npm run db:up

# Apply schema + generate client
npm run prisma:migrate

# Seed roles, permissions, a default division, and a super_admin account
npm run prisma:seed

# Optional: seed sample IATMI SM ITB events/articles (with placeholder cover images)
npm run prisma:seed:demo
```

The seed prints the default super_admin login (override via `SEED_SUPER_ADMIN_EMAIL` / `SEED_SUPER_ADMIN_PASSWORD` env vars before seeding).

## Run

```bash
npm run start:dev   # http://localhost:4000
```

Uploaded post media is written to `./uploads` and served at `/uploads/*`.

## Notes

- Auth: `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`.
- RBAC is permission-based (`@Permissions('post:create')`) with role shortcuts (`@Roles('admin')`) available; see `src/common/guards`.
- Event current/upcoming/past status is computed on read from `startDate`/`endDate` (`src/common/utils/event-status.util.ts`), never stored.
- Media storage is local-disk by default (`src/media/media.service.ts`); swap in an S3-compatible client there to match the `STORAGE_*` env vars for production.
