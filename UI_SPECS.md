# UI_SPECS.md — Synapse Demo UI Specification

## Global visual style
- light theme
- white / very light gray background
- blue + teal accents
- rounded cards
- subtle borders and light shadows
- clean sans-serif typography
- premium research SaaS tone

## Shared layout
### Top header
- Synapse logo at left
- centered search bar
- nav links: Discover, Papers, Authors, Labs
- right side: notification icon, user avatar

### Left sidebar
- Home
- Trending
- Following
- Saved
- Reviews
- divider
- Upload
- Analytics
- optional Admin section on moderation page

## Concept images
All previously generated concept images are stored under:
`./ui_concept/`

They are reference/design assets only.

## Page specs

### Discover / Home feed
- title: “Today’s Research Feed”
- topic chips: All, AI/ML, Biology, Physics, Materials, Neuroscience
- central feed with 3–6 cards
- right sidebar:
  - Trending Topics
  - Top Authors This Week
  - Impact Snapshot

Each feed card includes:
- vertical short-preview thumbnail
- title
- authors
- institution
- tags
- one-sentence summary
- engagement stats
- Read Paper button
- optional status pill

### Paper detail / discussion
Header:
- title
- authors
- institution/source/import info
- tags
- Save / Share / Read PDF

Main content:
- large preview player
- plain-language summary
- key claims
- limitations
- tabs: Overview, Discussion, Figures, Methods, Reviews

Discussion tab:
- threaded comments
- researcher avatars
- expert badge
- highlighted critique
- author response

Right sidebar:
- impact metrics
- top endorsers
- related papers

### Author profile / living CV
Header:
- portrait
- name
- institution
- field
- verified badge
- bio
- contact links
- ORCID-style line
- Follow / Message / View CV

Content:
- reputation and follower metrics
- research interest tags
- tabs: Publications, Reviews, Replications, Media, Activity
- recent papers list

Right sidebar:
- overview metrics
- reputation breakdown
- top topics
- recent followers

### Lab page
Hero:
- banner area
- group photo or logo tile
- lab name
- verified lab badge
- description
- PI info
- institution
- Follow / Contact / View Website

Metrics:
- followers
- papers
- datasets
- endorsements
- collaborations

Tabs:
- Publications
- Members
- Datasets
- Projects
- Media
- Activity

Right sidebar:
- collaborators
- funding snapshot
- research themes
- open roles
- upcoming events

### Upload Studio
Workflow:
1. Upload PDF
2. Add Metadata
3. Review AI Summary
4. Generate Short
5. Publish

Main panels:
- upload card
- extracted details
- summary
- claims
- limitations
- short preview
- script / style controls

Right sidebar:
- readiness checklist
- visibility & access
- categories
- Publish button

### Analytics
Top:
- date range
- content/profile selector
- export action

KPI cards:
- views
- watch time
- read-through rate
- discussion activity
- endorsements
- citations tracked
- follower growth

Main panels:
- traffic line chart
- top-performing content
- watch-to-read funnel
- audience by field
- audience by region
- traffic source
- performance table

Right sidebar:
- insights
- recommendations
- comparison vs previous period

### Trust & Moderation
Top summary cards:
- flagged items
- urgent cases
- average review time
- resolved today

Filters:
- All
- Urgent
- Misinformation Risk
- Copyright
- Harassment
- Spam
- Fraud

Main queue:
- content
- type
- reason for flag
- severity
- source
- status
- age

Actions:
- Approve
- Request Revision
- Remove
- Escalate
- More Actions

Right sidebar:
- policy & guidelines
- reviewer checklist
- selected case detail
