# DATA_MODEL.md — Synapse Demo Data Model

These are stable demo contracts for UI development, not production schemas.

## User
- id: string
- name: string
- email: string
- avatarUrl: string
- role: viewer | researcher | moderator | admin
- plan: free | pro_researcher | institution
- institutionName: string | null

## AuthorProfile
- id: string
- userId: string
- fullName: string
- title: string
- institution: string
- department: string
- location: string
- bio: string
- avatarUrl: string
- verified: boolean
- reputationScore: number
- followerCount: number
- followingCount: number
- endorsementCount: number
- citationCount: number
- totalViews: number
- topics: string[]
- website: string
- email: string
- orcid: string

## Lab
- id: string
- name: string
- institution: string
- description: string
- verified: boolean
- heroImageUrl: string
- groupImageUrl: string
- piName: string
- tags: string[]
- followerCount: number
- paperCount: number
- datasetCount: number
- endorsementCount: number
- collaborationCount: number

## Paper
- id: string
- title: string
- slug: string
- authors: string[]
- authorIds: string[]
- institution: string
- sourceLabel: string
- sourceType: uploaded | bioRxiv | arXiv | journal
- doi: string | null
- abstractPlain: string
- summaryShort: string
- tags: string[]
- thumbnailUrl: string
- previewDurationSec: number
- readUrl: string
- verifiedDiscussion: boolean
- trending: boolean
- createdAtLabel: string
- views: number
- comments: number
- endorsements: number
- citationsTracked: number
- claimsCount: number
- limitationsCount: number

## Short
- id: string
- paperId: string
- title: string
- previewImageUrl: string
- durationSec: number
- status: draft | ready | published
- style: default | clean | bold | illustrated
- scriptText: string
- watchCount: number
- readClickCount: number

## Comment
- id: string
- paperId: string
- authorName: string
- authorRoleLabel: string
- authorAffiliation: string
- avatarUrl: string
- body: string
- createdAtLabel: string
- expertBadge: boolean
- authorResponse: boolean
- highlighted: boolean
- replyToId: string | null
- likes: number
- replies: number

## AnalyticsMetricSet
- id: string
- entityType: author | paper | lab | global
- entityId: string
- periodLabel: string
- views: number
- watchTimeHours: number
- readThroughRate: number
- discussionActivity: number
- endorsements: number
- citationsTracked: number
- followerGrowth: number

## ModerationCase
- id: string
- contentType: paper | short | comment | account
- contentTitle: string
- contentOwner: string
- reasonCategory: Misinformation Risk | Copyright | Harassment | Spam | Fraud
- reasonDetail: string
- severity: low | medium | high
- source: Community Report | Automated Detection | Expert Concern | Behavioral Signals | User Report
- status: Triage | Under Review | Escalated | Action Needed | Resolved
- ageLabel: string
- notes: string
- reportCount: number
- doi: string | null
