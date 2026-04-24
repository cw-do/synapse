# DECISIONS.md

Use this file to record implementation choices not already fixed in the docs.

## Initial defaults
Context:
The project is starting from planning documents, before code scaffold.

Decision:
- Demo v1 is desktop-first
- Seeded JSON is the default data source
- Next.js is the default app framework
- `./ui_concept/` stores generated concept images and design references
- real AI features are deferred
- real auth is deferred

Impact:
These defaults reduce build ambiguity and keep the VPS demo lightweight.

## 2026-04-22 - Phase 1 scaffold environment
Context:
The repo started as planning documents only, and all installs and development work had to stay outside the base conda environment.

Decision:
- Created a dedicated `synapse` conda environment
- Chose `python=3.11` as the stable Python baseline for the repo tooling environment
- Included `nodejs=20` in the same conda environment so scaffolding and local development stay isolated
- Kept the toolchain on the default conda channels for reproducibility; `nodejs=22` was not available there during setup

Impact:
The demo can be installed and run repeatably without relying on the base conda environment, and the exact commands are documented in `README.md`.

## 2026-04-22 - Phase 1 route scaffold shape
Context:
Phase 1 is limited to app scaffolding, route creation, shell layout, and theme setup from the planning docs.

Decision:
- Scaffolded the app with Next.js App Router, TypeScript, and Tailwind CSS
- Added the required public routes plus the optional helper routes listed in `ROUTES.md` so sidebar navigation does not dead-end
- Set `/` to redirect to `/discover` to keep the product story focused on the primary entry experience

Impact:
The repo now matches the documented routing structure while staying within the intended Phase 1 scope.

## 2026-04-22 - UI concept asset handling and future model config
Context:
The docs reference `./ui_concept/` as design assets, and future AI-related code needs configurable OpenRouter defaults.

Decision:
- Mirrored `./ui_concept/` into `public/ui_concept/` and added `/design/ui-concepts` as an internal preview route
- Added `config/models.json` with OpenRouter defaults using `moonshotai/kimi-k2.6` for general text tasks and `google/gemini-3.1-flash-image-preview` for image generation

Impact:
Design references are directly viewable in-app, and future AI phases have a documented configuration entry point without expanding the current scope into real inference features.

## 2026-04-22 - Phase 2 mock data structure
Context:
The stable contracts in `DATA_MODEL.md` cover the core entities, but several routes also need supporting demo-only content such as trending topics, paper discussion detail, upload checklist content, and moderation guidance.

Decision:
- Implemented typed seed modules under `lib/data/` using TypeScript files rather than JSON so the contracts and seed data stay co-located and checked by the compiler
- Added selector helpers in `lib/data/selectors.ts` to keep pages from reaching into raw seed collections directly
- Added small supplemental demo-only seed types for route support content without changing the stable core entity contracts from `DATA_MODEL.md`

Impact:
Every current route can render coherent seeded content now, while later phases can build reusable UI and richer page implementations on top of the same selectors.

## 2026-04-22 - Phase 3 reusable UI primitives
Context:
Phase 2 made the route content coherent, but the page implementations still repeated card, chip, stat, list, and tab markup directly inside route files.

Decision:
- Added a small reusable UI layer under `components/ui/` for surface panels, KPI/stat cards, chips, tab rows, list rows, chart wrappers, and simple table rendering
- Refactored the seeded Phase 2 routes to consume those shared primitives instead of duplicating presentational markup
- Normalized several text separators while refactoring so content renders cleanly across Windows editing environments

Impact:
Later page-specific work can build faster and stay visually consistent because the common UI structures now live in one shared layer instead of being recreated route by route.

## 2026-04-23 - Phase 4 discover composition
Context:
The discovery route needed to move beyond a generic seeded page and become a real feed page with dedicated feed-card and right-rail structures, while still staying within the demo-first scope.

Decision:
- Added dedicated discover components for feed cards and right-sidebar sections under `components/discover/`
- Used the seeded paper and short data to render a vertical short-preview treatment directly inside each discovery card
- Kept topic chips static for now and recorded the feed as a deterministic demo surface rather than adding live filtering behavior

Impact:
`/discover` now reads as a distinct product surface instead of a generic page scaffold, and later discover refinements can build on dedicated components rather than page-local markup.

## 2026-04-23 - Phase 5 paper detail composition
Context:
The paper route needed to read like a true destination page rather than a seeded layout, especially around the header, preview block, and the discussion area that carries much of the product story.

Decision:
- Added dedicated paper-detail components under `components/papers/` for the hero, preview panel, discussion thread, and right sidebar
- Kept the tab system deterministic and discussion-first for the demo, with static tabs and seeded thread content rather than interactive tab state
- Used the existing seeded thumbnails and comment avatars to make the paper detail page feel more concrete without adding new dependencies or live media behavior

Impact:
`/papers/[paperId]` now functions as a polished product narrative page and gives later profile, lab, and moderation work a more complete destination to link into.

## 2026-04-23 - Phase 6 author profile composition
Context:
The author route needed to read like a living CV and research reputation page rather than a generic seeded profile block.

Decision:
- Added dedicated author-profile components under `components/authors/` for the hero, metrics strip, publications panel, and sidebar modules
- Kept the primary tab focus on Publications for the demo while leaving the other living-CV areas visible as static tabs
- Used the existing seeded profile, analytics, and publication data to strengthen the reputation and follower story without introducing new data contracts

Impact:
`/authors/[authorId]` now behaves like a credible destination page in the demo flow and gives discovery and paper-detail links a polished profile page to land on.

## 2026-04-23 - Phase 7 lab page composition
Context:
The lab route needed to move from a generic seeded layout to a credible group profile page with a stronger institutional and collaboration story.

Decision:
- Added dedicated lab-page components under `components/labs/` for the hero, metrics strip, publications panel, and sidebar modules
- Used the seeded lab images for a banner-plus-group-photo treatment rather than introducing a new media system
- Kept Publications as the active tab for the demo while exposing the rest of the lab sections as static tabs

Impact:
`/labs/[labId]` now reads as a polished institutional destination and gives author and discovery flows a stronger organizational landing page.

## 2026-04-23 - Phase 8 upload studio composition
Context:
The upload route needed to read like a true workflow page rather than a generic seeded dashboard, especially because it is one of the clearest product-story routes in the demo.

Decision:
- Added dedicated upload-studio components under `components/upload/` for the stepper, staged upload card, short preview area, and publish sidebar
- Kept the workflow deterministic and simulation-only, with a visible active step and seeded output rather than live parsing or generation state
- Surfaced the configured OpenRouter model names in the short-generation section to keep the future AI story visible without implementing real inference

Impact:
`/upload` now feels like a coherent product workflow page and can anchor later analytics and moderation stories without expanding beyond the docs.

## 2026-04-23 - Phase 9 analytics composition
Context:
The analytics route needed to move from a seeded dashboard scaffold to a clearer performance page with a strong KPI row, chart surfaces, and a credible recommendations sidebar.

Decision:
- Added dedicated analytics components under `components/analytics/` for the hero, KPI row, main analytics grid, and sidebar
- Kept charting visual and deterministic using CSS-based chart surfaces instead of introducing a chart library before the broader page set is complete
- Preserved the seeded table and audience breakdown data as the main source for analytics content so the route stays stable and repeatable

Impact:
`/analytics` now reads like a polished product analytics surface and gives later polish work a cleaner page-level structure to refine.

## 2026-04-23 - Phase 10 moderation composition
Context:
The moderation route needed to move beyond a seeded admin scaffold and read like a real trust-and-safety review surface with clear queue context and selected-case actions.

Decision:
- Added dedicated moderation components under `components/moderation/` for the hero, KPI row, filters, queue, and sidebar
- Kept moderation interactions deterministic and illustrative, with seeded actions and a static selected case rather than live review state
- Added an explicit admin actions module in the sidebar so the route reads like an operations surface instead of a generic content page

Impact:
`/admin/moderation` now matches the finish level of the other primary routes and keeps the moderation story coherent without expanding beyond demo-only behavior.

## 2026-04-23 - Phase 11 shell and fallback polish
Context:
The main product routes were complete, but the shared shell still had route-family highlighting gaps, helper pages were slightly looser than the primary routes, and there were no explicit loading or not-found states.

Decision:
- Added route-family matching metadata to navigation so top-level tabs stay highlighted across dynamic paper, author, lab, and admin pages
- Split the left rail into Browse, Workspace, and contextual Admin sections to better match the UI spec and the polished demo story
- Added global loading and not-found states plus small ambient visual treatments so transitions and missing seeded entities feel intentional rather than default

Impact:
The demo now behaves more coherently during navigation, handles fallback states cleanly, and presents a more consistent visual system across both primary and helper routes.

## 2026-04-23 - Phase 12 deployment scaffold
Context:
The docs specify a Linux VPS deployment model using Docker Compose and Nginx, and the user wants to run that shape locally first before moving to the VPS.

Decision:
- Enabled Next.js standalone output so the production container can run without carrying the full source tree into the final image
- Added a two-service `docker-compose.yml` with `app` and `nginx` to match the documented deployment model directly
- Added a minimal reverse-proxy Nginx config and documented `docker compose up --build` in `README.md`

Impact:
The repo now has a local-first deployment path that mirrors the intended VPS topology, reducing drift between laptop testing and later server setup.

## 2026-04-23 - Windows local Docker prerequisite note
Context:
The Phase 12 scaffold is aimed at a Linux VPS, but local validation for this repo is currently happening from Windows with WSL installed.

Decision:
- Documented that local `docker compose up --build` on Windows depends on Docker Desktop's Linux engine being up before Compose can talk to the daemon
- Added a short README troubleshooting flow based on `wsl -l -v`, `docker context ls`, and `docker version`

Impact:
Local startup guidance now distinguishes repo-level container config from host-level Docker Desktop issues, which reduces false alarms when the compose stack itself is valid.

## 2026-04-23 - Production transition baseline
Context:
The initial repository was intentionally scoped as a polished demo with seeded data and simulated actions, but the product direction has now expanded to require real users, uploads, comments, profiles, labs, favorites, playlists, and production persistence.

Decision:
- Transition the repo from demo-only planning to a production-capable v1 roadmap
- Keep the existing Next.js App Router codebase as the primary app runtime rather than introducing a separate backend service now
- Use PostgreSQL as the production source of truth and S3-compatible object storage for uploaded PDFs and derived assets
- Treat the existing seeded UI as transitional scaffolding that will be replaced route by route

Impact:
The project can now evolve incrementally from the existing interface work into a real application without a framework rewrite, while the planning docs and task list reflect the actual product scope.

## 2026-04-23 - Phase 13 concept-aligned route polish
Context:
Before adding production persistence, the current upload and discussion routes still felt noticeably flatter than the provided concept frames, especially around short customization controls and discussion engagement affordances.

Decision:
- Reworked the upload route to use a less redundant stepper and to expose concept-aligned short controls for target length, tone, and visual styles
- Updated the upload sidebar and source card so the page reads more like a creator workflow and less like a static dashboard
- Rebuilt the paper discussion thread with clearer threading, highlighted critiques, and visible like/dislike/reply controls

Impact:
The current seeded product surface better matches the intended "science creator platform" feel while the repo transitions toward real persistence and user actions.

## 2026-04-23 - Phase 14 persistence foundation
Context:
The repo needed a real substrate for the production transition before auth, uploads, comments, or playlists could be implemented honestly.

Decision:
- Added Drizzle ORM with a first-pass PostgreSQL schema covering users, sessions, profiles, CV entries, labs, papers, paper assets, upload jobs, comments, favorites, playlists, follows, analytics, and moderation
- Added local environment validation plus shared Postgres and S3-compatible storage clients
- Extended Docker Compose to include PostgreSQL and MinIO with service health checks and local bucket initialization
- Generated the initial SQL migration and documented seeded route data as transitional fallback only

Impact:
Later product phases can now build on a concrete persistence layer instead of expanding the mock-data surface further, while local development more closely matches the intended VPS topology.

## 2026-04-23 - Phase 15 initial auth model
Context:
Once Postgres and the schema were in place, the next blocking product capability was account ownership so uploads, settings, and future comments could belong to real users.

Decision:
- Implemented custom email/password auth inside the existing Next.js app using the `users` and `sessions` tables rather than adding an external auth provider first
- Added sign-up and sign-in routes, bcrypt-based password hashing, session-cookie issuance, and sign-out
- Added a protected settings page as the first authenticated surface and wired profile updates into both `users` and `author_profiles`

Impact:
The product now has a real account foundation that later upload ownership, comments, favorites, playlists, and lab management can attach to without changing architecture again.

## 2026-04-23 - Phases 16-25 production route conversion
Context:
The app needed to move from a mostly demo-backed shell into real persisted product flows for profiles, labs, uploads, comments, discovery, analytics, moderation, and deployment operations.

Decision:
- Kept the existing route structure but swapped the core product surfaces onto Postgres-backed queries with seed-data fallback only where a route would otherwise go blank
- Added real settings-driven profile/CV CRUD, lab membership management, upload job processing, threaded comments, favorites, playlists, search/filtering, analytics event capture, and moderation audit actions inside the single Next.js app
- Added a second migration for comment reactions and moderation action records, plus explicit backup/restore and migration-on-deploy scripts for the Compose stack

Impact:
Most user-facing routes now operate on real persisted data and authenticated actions, while local deployment and recovery procedures are documented well enough to support production-style operation on a single VPS.
