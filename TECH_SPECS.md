# TECH_SPECS.md — Synapse Demo Technical Specification

## Build goal
A polished demo deployable on a Linux VPS with minimal operational complexity.

## Recommended stack
### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS

### Backend
Preferred for v1 demo:
- Next.js route handlers and local mock data
- avoid separate backend unless needed

Optional later:
- FastAPI

### Database
Default choice for demo v1:
- seeded JSON + local mock API

Optional later:
- PostgreSQL with seed script

### Charts
- Recharts

### Icons
- lucide-react

## Deployment model
- Linux VPS
- Docker Compose
- Nginx reverse proxy
- one domain/subdomain

## Default assumptions
- demo-first, not production-ready
- no auth required for public demo
- all content may be mocked
- actions may be simulated
- upload flow does not require real AI
- notifications are static
- moderation is illustrative

## Non-goals
Do not implement in v1:
- real auth
- real payments
- real notification delivery
- real AI inference
- real vector search
- real moderation automation
- real file ingestion pipeline

## App structure
```text
app/
  discover/
  papers/[paperId]/
  authors/[authorId]/
  labs/[labId]/
  upload/
  analytics/
  admin/moderation/
components/
lib/
public/
  ui_concept/
```

## Data source strategy
Use local seeded data files under `lib/data/`.

## Docker recommendation
Simple two-service setup is enough:
- app
- nginx

## One-command expectation
The demo should run with:
- `docker compose up --build`

Codex should not change framework, routing pattern, or data strategy unless explicitly told.
