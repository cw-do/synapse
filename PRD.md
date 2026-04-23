# PRD.md — Synapse Demo Product Requirements

## Product one-liner
A science-native discovery and validation platform where papers, AI-generated short summaries, discussion, reputation, and research profiles live in one interface.

## Demo objective
Build a convincing desktop-first product demo that shows what Synapse could look and feel like to investors, design partners, and early adopters.

The demo must communicate:
- what the product is
- who it is for
- how a researcher uploads work
- how viewers discover and engage with work
- how authors, labs, analytics, and moderation fit together

## Primary audience
- investors
- research administrators
- labs and PIs
- technically literate scientists
- product/design collaborators

## Success criteria
The demo is successful if a viewer can understand the full product story by clicking through the main pages without needing explanation.

Required pages:
1. discovery feed
2. paper detail page with discussion
3. author profile / living CV
4. lab profile
5. upload studio
6. analytics
7. trust & moderation

## In scope
- polished desktop web app
- shared navigation and design system
- mock but realistic research content
- clickable navigation between major pages
- simulated actions such as Follow, Save, Read Paper, Upload, Publish
- charts and metrics rendered from mock data

## Out of scope
- real video generation
- real AI summarization
- real moderation ML
- real payments
- real verification logic
- institution SSO
- production auth
- live analytics ingestion
- full mobile app

## Demo behavior
All user actions may be simulated.

Examples:
- “Read Paper” opens a static route
- “Publish Short” shows success UI without AI
- moderation actions update local UI only
- charts use seeded JSON
- upload flow is visual only

## Visual principles
- trustworthy, science-native, premium
- modern SaaS quality
- clean white surfaces, blue/teal accents, rounded cards
- dense but readable
- consistent shared components

## Definition of done
- all required routes render
- shared layout is consistent
- seeded data loads without errors
- navigation works
- charts and cards populate correctly
- the app can be launched on the VPS in a repeatable way
