# TASKS.md - Synapse Build Tasks

Status legend:
- [ ] not started
- [-] in progress
- [x] complete

## Phase 0 - alignment
- [x] Read all docs
- [x] Summarize architecture and scope
- [x] Confirm no contradictions
- [x] Record assumptions in `DECISIONS.md`

## Phase 1 - scaffold
- [x] Scaffold Next.js app with TypeScript and Tailwind
- [x] Create app routes from `ROUTES.md`
- [x] Create shared layout shell
- [x] Add global theme tokens
- [x] Add support for `./ui_concept/`

## Phase 2 - mock data
- [x] Create seed data files under `lib/data/`
- [x] Define typed interfaces matching the original demo data model
- [x] Build helper selectors
- [x] Ensure every route has enough data

## Phase 3 - reusable UI system
- [x] Build shared cards
- [x] Build stat/KPI components
- [x] Build chips/tags
- [x] Build tables/list rows
- [x] Build chart wrappers
- [x] Build tab rows

## Phase 4 - Discover demo surface
- [x] Build `/discover`
- [x] Add feed cards
- [x] Add right sidebar modules
- [x] Link feed items to papers

## Phase 5 - Paper detail demo surface
- [x] Build `/papers/[paperId]`
- [x] Add header metadata and actions
- [x] Add preview player
- [x] Add summary / claims / limitations
- [x] Add discussion thread
- [x] Add right sidebar modules

## Phase 6 - Author profile demo surface
- [x] Build `/authors/[authorId]`
- [x] Add profile hero section
- [x] Add metrics and badges
- [x] Add publications list
- [x] Add right sidebar modules

## Phase 7 - Lab page demo surface
- [x] Build `/labs/[labId]`
- [x] Add lab hero/banner
- [x] Add lab metrics
- [x] Add publications and tabs
- [x] Add collaborators/funding/themes/events sidebar

## Phase 8 - Upload Studio demo surface
- [x] Build `/upload`
- [x] Add stepper
- [x] Add upload card and metadata
- [x] Add summary/claims/limitations
- [x] Add short preview and publish controls
- [x] Add readiness checklist sidebar

## Phase 9 - Analytics demo surface
- [x] Build `/analytics`
- [x] Add KPI row
- [x] Add charts
- [x] Add best-performing content table
- [x] Add insights sidebar

## Phase 10 - Moderation demo surface
- [x] Build `/admin/moderation`
- [x] Add admin sidebar section
- [x] Add moderation KPI cards
- [x] Add filters
- [x] Add queue table
- [x] Add selected case sidebar
- [x] Add action buttons

## Phase 11 - polish
- [x] Align spacing and typography
- [x] Verify nav highlighting
- [x] Check loading/fallback states
- [x] Ensure consistency with `./ui_concept/`

## Phase 12 - initial deployment scaffold
- [x] Add Dockerfile
- [x] Add docker-compose.yml
- [x] Add nginx config
- [-] Test VPS startup
- [x] Document run commands
- [x] Document Windows Docker Desktop prerequisite

## Phase 13 - demo QA
- [x] Tighten upload and discussion surfaces toward the UI concept direction
- [x] Click all major routes
- [ ] Check console for errors
- [x] Verify seeded data integrity
- [x] Verify the product story is coherent

## Phase 14 - production foundation
- [x] Add production environment variable schema
- [x] Add database library and migration tooling
- [x] Provision PostgreSQL in local Docker Compose
- [x] Add object storage service or integration for local development
- [x] Define production database schema from `DATA_MODEL.md`
- [x] Add repeatable migrations
- [x] Add seed strategy for development-only sample data
- [x] Add health checks for app, database, and storage

## Phase 15 - authentication and authorization
- [x] Add sign-up, sign-in, and sign-out flows
- [x] Add password hashing and session persistence
- [x] Add auth guards for protected actions
- [x] Add user roles and authorization helpers
- [x] Add user settings page
- [x] Add profile/avatar update flow

## Phase 16 - user profiles and living CV
- [x] Replace seeded author profile pages with database-backed pages
- [x] Add author profile creation on first login
- [x] Add profile editing forms
- [x] Add CV section CRUD
- [x] Add publications list sourced from real paper records
- [x] Add follow author flow

## Phase 17 - lab creation and management
- [x] Replace seeded lab pages with database-backed pages
- [x] Add lab creation flow
- [x] Add lab editing flow
- [x] Add lab membership model and permissions
- [x] Add lab member management UI
- [x] Add paper-to-lab association flow

## Phase 18 - real upload pipeline
- [x] Replace demo upload screen with multipart PDF upload flow
- [x] Validate file type and file size on server
- [x] Store PDFs in object storage
- [x] Create paper and upload job records
- [x] Add processing status UI
- [x] Add retry and failure states for uploads

## Phase 19 - extraction and generated paper content
- [x] Add PDF text extraction job
- [x] Add metadata extraction for title, authors, abstract, and sections
- [x] Add summary, claims, and limitations generation pipeline
- [x] Persist extracted paper detail records
- [x] Render paper pages from database content
- [x] Add pending-processing and failed-processing states to paper pages

## Phase 20 - comments and discussion
- [x] Replace seeded discussion thread with database-backed comments
- [x] Add create comment flow
- [x] Add reply-to-comment flow
- [x] Add edit/delete permissions for comment authors and moderators
- [x] Add report-comment flow
- [x] Add pagination or incremental loading for long threads

## Phase 21 - favorites, follows, and playlists
- [x] Rename Saved product language to Favorites where appropriate
- [x] Add favorite / unfavorite paper flow
- [x] Replace `/saved` with production favorites behavior or route migration
- [x] Add playlist creation flow
- [x] Add add-to-playlist flow from paper cards and detail pages
- [x] Add playlist detail page
- [x] Add playlist management UI
- [x] Add follow user and follow lab flows

## Phase 22 - discovery and feed productionization
- [x] Replace seeded discover feed with database-backed paper feed
- [x] Add recent, trending, and following feed modes
- [x] Add tag/topic filtering backed by persisted paper tags
- [x] Add favorites and playlist affordances in feed cards
- [x] Add search entry points for papers, authors, and labs

## Phase 23 - analytics productionization
- [x] Add analytics event capture for views, favorites, follows, comments, and playlist actions
- [x] Add aggregated analytics queries
- [x] Replace seeded analytics route with real metrics
- [x] Add author and lab analytics views based on persisted data

## Phase 24 - moderation productionization
- [x] Add moderation case creation from reports
- [x] Add queue backed by database records
- [x] Add moderation actions with persisted state changes
- [x] Add audit trail for moderator actions
- [x] Add account, paper, comment, lab, and playlist moderation coverage

## Phase 25 - deployment hardening
- [x] Extend Docker Compose with Postgres and storage services for local production-style runs
- [x] Add backup and restore procedure for Postgres
- [x] Add persistent volume strategy
- [x] Add environment-specific config docs for VPS deployment
- [x] Add migration-on-deploy strategy
- [-] Verify end-to-end startup on Linux VPS

## Phase 26 - production QA and launch readiness
- [ ] Run full route QA against database-backed flows
- [ ] Verify auth, upload, comment, favorite, playlist, profile, and lab flows end to end
- [ ] Verify permissions and moderation edge cases
- [ ] Verify processing failure paths
- [ ] Check performance of primary pages
- [ ] Finalize launch checklist
