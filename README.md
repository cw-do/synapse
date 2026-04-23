# Synapse Demo

Phase 1 scaffold for the Synapse desktop-first product demo defined by `PRD.md`, `UI_SPECS.md`, `TECH_SPECS.md`, `DATA_MODEL.md`, and `ROUTES.md`.

## Local setup

### Windows PowerShell

```powershell
conda create -n synapse python=3.11 nodejs=20 -y
conda activate synapse
npm install
npm run dev
```

### macOS / Linux shell

```bash
conda create -n synapse python=3.11 nodejs=20 -y
conda activate synapse
npm install
npm run dev
```

The app runs locally at `http://localhost:3000`.

## Useful commands

```bash
conda activate synapse
npm run lint
npm run build
```

## Docker Compose

Run the local containerized stack with the same two-service shape intended for the VPS:

```bash
docker compose up --build
```

The app will be available at `http://localhost`.

To stop the stack:

```bash
docker compose down
```

To rebuild after code changes:

```bash
docker compose up --build
```

## Notes

- Perform all project installs and development work inside the `synapse` conda environment.
- `public/ui_concept/` mirrors the reference images from `./ui_concept/` so they can be previewed inside the app at `/design/ui-concepts`.
- Future AI-related code should use the OpenRouter settings defined in `config/models.json` and the API key from `.env`.
- Container deployment uses a standalone Next.js build behind Nginx so the local Docker path matches the planned Linux VPS deployment model.
