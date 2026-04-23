# DATA_MODEL.md - Synapse Production Data Model

These are product-level contracts for the production transition. They are not final SQL DDL, but they define the entities the app must support.

## User
- id: string
- email: string
- username: string
- displayName: string
- passwordHash: string | null
- avatarUrl: string | null
- role: viewer | researcher | moderator | admin
- status: active | invited | suspended
- institutionName: string | null
- bio: string | null
- createdAt: datetime
- updatedAt: datetime

## Session
- id: string
- userId: string
- expiresAt: datetime
- createdAt: datetime
- ipAddress: string | null
- userAgent: string | null

## AuthorProfile
- id: string
- userId: string
- fullName: string
- headline: string | null
- title: string | null
- institution: string | null
- department: string | null
- location: string | null
- bio: string | null
- avatarUrl: string | null
- verified: boolean
- website: string | null
- emailPublic: string | null
- orcid: string | null
- topics: string[]
- createdAt: datetime
- updatedAt: datetime

## CVEntry
- id: string
- authorProfileId: string
- sectionType: education | appointment | publication | award | grant | talk | media | service
- title: string
- organization: string | null
- startDate: date | null
- endDate: date | null
- description: string | null
- sortOrder: number

## Lab
- id: string
- slug: string
- name: string
- institution: string | null
- description: string
- verified: boolean
- heroImageUrl: string | null
- groupImageUrl: string | null
- website: string | null
- location: string | null
- createdByUserId: string
- createdAt: datetime
- updatedAt: datetime

## LabMember
- id: string
- labId: string
- userId: string
- roleLabel: string
- isAdmin: boolean
- joinedAt: datetime

## Paper
- id: string
- slug: string
- ownerUserId: string
- primaryAuthorProfileId: string | null
- labId: string | null
- title: string
- abstractPlain: string | null
- summaryShort: string | null
- sourceType: uploaded | external_import
- sourceLabel: string | null
- doi: string | null
- institution: string | null
- status: draft | processing | published | failed | archived
- visibility: public | unlisted | private
- readUrl: string | null
- thumbnailUrl: string | null
- previewDurationSec: number | null
- verifiedDiscussion: boolean
- createdAt: datetime
- updatedAt: datetime
- publishedAt: datetime | null

## PaperAuthor
- id: string
- paperId: string
- authorProfileId: string | null
- displayName: string
- affiliation: string | null
- sortOrder: number

## PaperTag
- id: string
- paperId: string
- tag: string

## PaperAsset
- id: string
- paperId: string
- assetType: pdf | thumbnail | preview_image | generated_artifact
- storageKey: string
- mimeType: string
- fileSizeBytes: number
- createdAt: datetime

## UploadJob
- id: string
- paperId: string
- uploadedByUserId: string
- status: queued | processing | complete | failed
- step: upload | extract_text | extract_metadata | generate_summary | generate_preview
- errorMessage: string | null
- createdAt: datetime
- updatedAt: datetime

## PaperDetail
- id: string
- paperId: string
- plainLanguageSummary: string | null
- keyClaims: json
- limitations: json
- figures: json
- methods: json
- reviews: json
- generatedAt: datetime | null

## Comment
- id: string
- paperId: string
- authorUserId: string
- parentCommentId: string | null
- body: string
- status: visible | hidden | removed
- highlighted: boolean
- createdAt: datetime
- updatedAt: datetime

## Favorite
- id: string
- userId: string
- paperId: string
- createdAt: datetime

## Playlist
- id: string
- userId: string
- slug: string
- title: string
- description: string | null
- visibility: public | private | unlisted
- createdAt: datetime
- updatedAt: datetime

## PlaylistItem
- id: string
- playlistId: string
- paperId: string
- note: string | null
- sortOrder: number
- addedAt: datetime

## Follow
- id: string
- followerUserId: string
- targetType: user | author | lab
- targetId: string
- createdAt: datetime

## AnalyticsEvent
- id: string
- actorUserId: string | null
- entityType: paper | author | lab | playlist | comment
- entityId: string
- eventType: view | open_pdf | comment_create | favorite_add | playlist_add | follow
- createdAt: datetime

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
- contentType: paper | comment | account | lab | playlist
- contentId: string
- contentTitle: string
- contentOwnerId: string | null
- reasonCategory: misinformation_risk | copyright | harassment | spam | fraud
- reasonDetail: string
- severity: low | medium | high
- source: community_report | automated_detection | expert_concern | behavioral_signals | user_report
- status: triage | under_review | escalated | action_needed | resolved
- notes: string | null
- reportCount: number
- createdAt: datetime
- updatedAt: datetime
