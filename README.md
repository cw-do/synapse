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

## Recommended local workflow

For the current production-transition build, use this order:

```powershell
conda activate synapse
docker compose up -d postgres minio minio-init
npm run dev
```

Then open:

- `http://localhost:3000/discover`
- `http://localhost:3000/sign-up`
- `http://localhost:3000/upload`

If you want to verify the full production-style container stack instead of `npm run dev`:

```powershell
conda activate synapse
docker compose up -d --build
```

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

## Current test path

The main real workflow to verify right now is:

1. Create an account at `/sign-up`
2. Open `/settings` and save profile, CV, and lab data
3. Open `/upload` and submit a real PDF
4. Confirm redirect to the generated `/papers/[paperId]` page
5. Add comments or replies on the paper page
6. Favorite the paper or add it to a playlist
7. Check `/analytics` and `/admin/moderation`

Expected current behavior:

- the header account pill shows the signed-in user display name and username
- the upload source panel shows an empty state before any real PDF is chosen
- uploaded PDFs are stored in MinIO and parsed into a paper record immediately
- seeded demo content still exists on some routes while the app transitions fully to database-backed content

Named Docker volumes are already configured for persistence:

- `postgres_data` stores PostgreSQL data files
- `minio_data` stores uploaded PDFs and derived assets

If you want a clean reset locally:

```bash
docker compose down -v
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
- server action upload size is configured for real PDF uploads up to 25 MB
- `pdf-parse` is configured for the standalone Docker runtime so server-side PDF parsing works inside the production image

## Backups and restore

Create a Postgres backup from the running Compose stack:

```bash
./deploy/backup-postgres.sh
```

Restore from a SQL backup:

```bash
./deploy/restore-postgres.sh deploy/backups/synapse-YYYYMMDD-HHMMSS.sql
```

On Windows PowerShell, run the same commands inside WSL or use `bash`:

```powershell
wsl bash -lc "./deploy/backup-postgres.sh"
```

## Migration strategy

When the schema changes:

```bash
conda activate synapse
npm run db:generate
```

For a deployed stack, run migrations before or during rollout:

```bash
./deploy/run-migrations.sh
docker compose up -d --build
```

Recommended deploy order:

1. back up Postgres
2. pull the new repo state
3. update `.env`
4. run `./deploy/run-migrations.sh`
5. run `docker compose up -d --build`
6. verify `http://<your-host>/api/health`

## VPS environment notes

For a Linux VPS deployment, set production values in `.env` for:

- `APP_URL`
- `DATABASE_URL`
- `SESSION_SECRET`
- `STORAGE_ENDPOINT`
- `STORAGE_REGION`
- `STORAGE_BUCKET_PAPERS`
- `STORAGE_BUCKET_ASSETS`
- `STORAGE_ACCESS_KEY_ID`
- `STORAGE_SECRET_ACCESS_KEY`
- `OPENROUTER_API_KEY`

The current local Compose file is suitable for production-style validation on a single VPS, but you should still:

- place the repo outside OneDrive or any cloud-synced directory
- terminate TLS at Nginx or an upstream reverse proxy
- keep the Docker named volumes on persistent disk
- run the backup script before risky migrations or deploys

## Notes

- Perform all project installs and development work inside the `synapse` conda environment.
- `public/ui_concept/` mirrors the reference images from `./ui_concept/` so they can be previewed inside the app at `/design/ui-concepts`.
- Seeded content still exists as transitional fallback while the routes are migrated to real persistence.
- If a Windows build fails on `.next` with an `EPERM` or lock error, remove `.next` and rerun the build.
