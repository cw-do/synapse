# TECH_SPECS.md - Synapse Technical Specification

## Build goal
A production-capable research publishing platform deployable on a Linux VPS with a pragmatic architecture, minimal service sprawl, and room for later scale.

## Approved architecture
Use a single Next.js application as the primary web and server runtime.

Chosen baseline:
- Next.js app for UI, server actions, and route handlers
- PostgreSQL for persistent application data
- object storage for PDFs and derived assets
- background job processing for PDF extraction and generated content workflows

Do not split into a separate backend service unless explicitly instructed later.

## Recommended stack
### App framework
- Next.js (App Router)
- TypeScript
- Tailwind CSS

### Backend within app
- Next.js route handlers
- Next.js server actions where appropriate
- background worker entrypoint inside the same repo if needed

### Database
- PostgreSQL as the primary datastore
- migrations required
- seed scripts optional for non-production demo content only

### Storage
- S3-compatible object storage for uploaded PDFs, thumbnails, previews, and generated assets
- local filesystem storage may be used only as a development fallback

### Auth
- app-managed authentication with persistent user accounts and sessions
- support for role-based authorization: viewer, researcher, moderator, admin

### Content processing
- PDF upload validation
- text extraction pipeline
- metadata extraction
- generated summary, claims, and limitations pipeline
- asynchronous processing status tracking

### Charts
- Recharts or existing chart layer may be used for real analytics UI

### Icons
- lucide-react

## Deployment model
- Linux VPS
- Docker Compose
- Nginx reverse proxy
- app service
- postgres service
- storage service or external object storage
- one domain/subdomain

## Default assumptions
- desktop-first
- public read access for discovery and paper pages unless later restricted
- authenticated actions for upload, comments, favorites, playlists, profile editing, and lab management
- analytics may begin with derived aggregates instead of streaming infra
- moderation is human-led with explicit review surfaces

## Non-goals for v1
Do not implement in v1:
- institution SSO
- payments
- full mobile app
- real-time collaborative editing
- public third-party API
- advanced recommendation infrastructure
- fully automated moderation enforcement

## App structure
```text
app/
  (marketing-auth if needed)/
  discover/
  papers/[paperId]/
  authors/[authorId]/
  labs/[labId]/
  upload/
  analytics/
  favorites/
  playlists/
  settings/
  admin/moderation/
  api/
components/
lib/
  db/
  auth/
  storage/
  jobs/
  data/
public/
```

## Data source strategy
- PostgreSQL is the source of truth for production entities
- object storage is the source of truth for uploaded files and derived assets
- seeded local data may remain only as temporary fallback during migration work and should be retired from core routes

## Operational requirements
- environment variables must be documented and validated
- database migrations must run repeatably
- uploads must be size-limited and type-validated
- background processing must be retryable and observable
- the app must degrade gracefully when extraction or generation jobs are pending or fail

## One-command expectation
The production-oriented local stack should eventually run with:
- `docker compose up --build`

That stack should include the app plus its required persistence services, not just static demo containers.

Codex should keep the existing framework and routing direction, and evolve the app from demo scaffolding into the approved production architecture.
