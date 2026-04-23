# TASKS.md - Synapse Demo Build Tasks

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
- [x] Define typed interfaces matching `DATA_MODEL.md`
- [x] Build helper selectors
- [x] Ensure every route has enough data

## Phase 3 - reusable UI system
- [x] Build shared cards
- [x] Build stat/KPI components
- [x] Build chips/tags
- [x] Build tables/list rows
- [x] Build chart wrappers
- [x] Build tab rows

## Phase 4 - Discover
- [x] Build `/discover`
- [x] Add feed cards
- [x] Add right sidebar modules
- [x] Link feed items to papers

## Phase 5 - Paper detail
- [x] Build `/papers/[paperId]`
- [x] Add header metadata and actions
- [x] Add preview player
- [x] Add summary / claims / limitations
- [x] Add discussion thread
- [x] Add right sidebar modules

## Phase 6 - Author profile
- [x] Build `/authors/[authorId]`
- [x] Add profile hero section
- [x] Add metrics and badges
- [x] Add publications list
- [x] Add right sidebar modules

## Phase 7 - Lab page
- [x] Build `/labs/[labId]`
- [x] Add lab hero/banner
- [x] Add lab metrics
- [x] Add publications and tabs
- [x] Add collaborators/funding/themes/events sidebar

## Phase 8 - Upload Studio
- [x] Build `/upload`
- [x] Add stepper
- [x] Add upload card and metadata
- [x] Add summary/claims/limitations
- [x] Add short preview and publish controls
- [x] Add readiness checklist sidebar

## Phase 9 - Analytics
- [x] Build `/analytics`
- [x] Add KPI row
- [x] Add charts
- [x] Add best-performing content table
- [x] Add insights sidebar

## Phase 10 - Moderation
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

## Phase 12 - deployment
- [x] Add Dockerfile
- [x] Add docker-compose.yml
- [x] Add nginx config
- [-] Test VPS startup
- [x] Document run commands

## Phase 13 - final QA
- [ ] Click all major routes
- [ ] Check console for errors
- [ ] Verify seeded data integrity
- [ ] Verify the product story is coherent
