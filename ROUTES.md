# ROUTES.md — Synapse Demo Route Map

## Public routes
- `/`
- `/discover`
- `/papers/[paperId]`
- `/authors/[authorId]`
- `/labs/[labId]`
- `/upload`
- `/analytics`
- `/admin/moderation`

## Optional helper routes
- `/design/ui-concepts`
- `/trending`
- `/following`
- `/saved`
- `/reviews`

## Route behavior rules
- no broken links
- all top-nav and sidebar items should lead somewhere meaningful
- buttons can be simulated but should not 404
- Read Paper buttons should point to actual paper detail pages
- Follow/Save/Publish may trigger mock UI feedback only

## Recommended nav mapping
Top nav:
- Discover -> `/discover`
- Papers -> `/papers/paper-alphafold-3`
- Authors -> `/authors/alex-chen`
- Labs -> `/labs/open-materials-discovery-lab`

Sidebar:
- Home -> `/discover`
- Upload -> `/upload`
- Analytics -> `/analytics`
- Trust & Moderation -> `/admin/moderation`
