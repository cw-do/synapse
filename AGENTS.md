# AGENTS.md — Codex Operating Rules for Synapse Demo

## Purpose
This repository is for building a polished demo-only version of Synapse on a Linux VPS.

## Source of truth
Obey these files in this order:
1. `PRD.md`
2. `UI_SPECS.md`
3. `TECH_SPECS.md`
4. `DATA_MODEL.md`
5. `ROUTES.md`
6. `TASKS.md`
7. `DECISIONS.md`

## Build contract
1. Do not expand scope beyond the docs.
2. Do not change framework or routing style unless explicitly instructed.
3. Do not introduce new dependencies unless clearly justified.
4. Prefer mock data and deterministic behavior over incomplete real features.
5. If a detail is already specified in the docs, do not ask again.
6. If a missing detail does not block progress, make the simplest reasonable choice and write it to `DECISIONS.md`.
7. If a missing detail does block architecture, schema, or route structure, ask one concise question only.
8. Keep code modular and typed.
9. Update `TASKS.md` as tasks are completed.
10. Keep the app runnable in a repeatable way on a VPS.

## Default implementation behavior
Unless a doc says otherwise:
- desktop-first
- actions may be simulated
- auth is not required
- charts use mock data
- upload flow is UI-only
- notifications are static
- moderation is illustrative
- all content is demo seed content

## Change management
When making a meaningful implementation choice not already specified, append a short note to `DECISIONS.md` using:

```md
## YYYY-MM-DD — Decision title
Context:
Decision:
Impact:
```

## Questions policy
Before asking a question, check:
- Is the answer already in docs?
- Can a safe default be used?
- Would asking interrupt progress unnecessarily?

Only ask if the answer changes:
- routing
- core schema
- framework
- deployment method
- public scope

## Delivery priority
Optimize for:
1. polished demo coherence
2. predictable build process
3. low ambiguity
4. low maintenance burden
5. later extensibility
