# PRD.md - Synapse Product Requirements

## Product one-liner
A science-native publishing and discussion platform where researchers upload papers, generate structured paper pages, build living CVs and lab profiles, and engage through comments, saves, favorites, and playlists.

## Product objective
Build a production-capable desktop-first web app that works as a science-focused equivalent of a modern creator platform, with papers as the primary content object instead of videos.

The product must communicate:
- what Synapse is
- who it is for
- how researchers upload and publish work
- how viewers discover, save, favorite, and organize papers
- how discussion, reputation, profiles, labs, analytics, and moderation fit together

## Primary audience
- researchers
- labs and PIs
- research administrators
- technically literate scientists
- science-focused early adopters

## Core product story
Synapse should feel like "YouTube for science journals":
- researchers create accounts and publish papers
- papers become shareable detail pages with generated summaries and structured metadata
- viewers comment, follow, favorite, and organize papers into playlists
- authors maintain living CVs
- labs maintain profile pages and group identity
- analytics and moderation support platform operations

## Success criteria
The product is successful if a new user can:
1. create an account
2. create or edit a researcher profile / living CV
3. upload a PDF
4. receive a generated paper page with extracted content
5. comment on a paper
6. favorite papers and add them to playlists
7. browse author and lab pages with real persisted content

Required pages:
1. discovery feed
2. paper detail page with real discussion
3. author profile / living CV
4. lab profile
5. upload studio
6. analytics
7. trust & moderation
8. auth pages
9. favorites and playlists
10. user settings / profile editing

## In scope
- production-capable Next.js web app
- real user accounts and sessions
- persistent PostgreSQL data
- PDF upload flow
- storage for uploaded PDFs and derived assets
- extracted paper metadata and generated summary content
- real comments and replies
- author profiles / living CV editing
- lab creation and lab management
- favorites
- playlists / collections
- role-aware moderation surfaces
- analytics backed by persisted events or aggregated records

## Out of scope for v1
- institution SSO
- payments
- full mobile app
- advanced recommendation systems
- automated moderation ML enforcement
- real-time collaborative editing
- public API for third-party developers
- multi-tenant enterprise admin controls

## Default implementation behavior
Unless later specified otherwise:
- desktop-first
- public discovery is readable without auth
- upload, comment, favorite, playlist, profile, and lab creation require auth
- generated paper content may start with deterministic extraction and staged AI summarization
- moderation starts with human-reviewed workflows
- analytics may begin as batch or derived aggregates rather than a full streaming pipeline

## Visual principles
- trustworthy, science-native, premium
- modern SaaS quality
- clean white surfaces, blue/teal accents, rounded cards
- dense but readable
- consistent shared components

## Definition of done for production v1
- users can register, sign in, and persist sessions
- users can create and edit profile / CV data
- users can upload a PDF and create a paper record
- uploaded papers render on real paper detail pages
- users can comment and reply on papers
- users can favorite papers and manage playlists
- labs can be created and edited by authorized users
- seeded demo data is no longer required for core user flows
- the app can be launched repeatably on a Linux VPS with Postgres and storage configured
