# Synapse

Synapse is evolving from a polished demo into a production-capable science publishing platform: a research-first product where users upload papers, generate structured paper pages and shorts, build living CVs and lab profiles, and discuss work in public threads.

## Local setup

### Windows PowerShell

```powershell
conda create -n synapse python=3.11 nodejs=20 -y
conda activate synapse
npm install
Copy-Item .env.example .env
npm run dev
```

### macOS / Linux shell

```bash
conda create -n synapse python=3.11 nodejs=20 -y
conda activate synapse
npm install
cp .env.example .env
npm run dev
```

The app runs locally at `http://localhost:3000`.

## Useful commands

```bash
conda activate synapse
npm run lint
npm run build
npm run db:generate
npm run db:migrate
```

## Environment

The production foundation now expects:

- `DATABASE_URL` for PostgreSQL
- `STORAGE_ENDPOINT` and storage credentials for S3-compatible storage
- `STORAGE_BUCKET_PAPERS` and `STORAGE_BUCKET_ASSETS`
- `APP_URL` for local or deployed app origin
- `OPENROUTER_API_KEY` for future generation workflows

Start from `.env.example` and override values as needed.

## Docker Compose

The local production-style stack now includes:

- `app`
- `nginx`
- `postgres`
- `minio`

Run the stack:

```bash
docker compose up --build
```

App endpoints:

- product: `http://localhost`
- app health: `http://localhost/api/health`
- MinIO API: `http://localhost:9000`
- MinIO console: `http://localhost:9001`
- Postgres: `localhost:5432`

The compose stack initializes the local object-storage buckets:

- `synapse-papers`
- `synapse-assets`

To stop the stack:

```bash
docker compose down
```

To rebuild after code changes:

```bash
docker compose up --build
```

### Windows Docker Desktop prerequisite

On Windows, `docker compose up --build` requires the Docker Desktop Linux engine to be running first. If you see an error referencing `dockerDesktopLinuxEngine` or `//./pipe/dockerDesktopLinuxEngine`, the CLI is installed but the Docker daemon is not available yet.

Before running Compose:

```powershell
wsl -l -v
docker context ls
docker version
```

Expected local state:

- your WSL distro exists and reports `VERSION 2`
- the `desktop-linux` context is available
- `docker version` shows both `Client` and `Server` sections without a pipe error

If `docker version` fails with the Linux engine pipe error:

1. Launch Docker Desktop and wait until it reports that the engine is running.
2. In Docker Desktop settings, ensure WSL 2 integration is enabled for your distro.
3. If prompted after a fresh WSL install, restart Windows once so Docker Desktop can finish wiring into WSL.
4. Re-run `docker version`, then run `docker compose up --build`.

## Database and storage foundation

The repo now includes:

- Drizzle schema under `lib/db/schema.ts`
- migration config in `drizzle.config.ts`
- generated migrations under `drizzle/`
- env validation in `lib/env.ts`
- Postgres client in `lib/db/client.ts`
- S3-compatible storage client in `lib/storage/client.ts`

Current productionization status:

- schema and migrations are scaffolded
- local Postgres and MinIO services are wired into Docker Compose
- `/api/health` verifies the app can reach Postgres and exposes the configured storage buckets

## Notes

- Perform all project installs and development work inside the `synapse` conda environment.
- `public/ui_concept/` mirrors the reference images from `./ui_concept/` so they can be previewed inside the app at `/design/ui-concepts`.
- Seeded content still exists as transitional fallback while the routes are migrated to real persistence.
