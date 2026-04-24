export type UserRole = "viewer" | "researcher" | "moderator" | "admin";
export type UserPlan = "free" | "pro_researcher" | "institution";
export type PaperSourceType = "uploaded" | "bioRxiv" | "arXiv" | "journal";
export type ShortStatus = "draft" | "ready" | "published";
export type ShortStyle = "default" | "clean" | "bold" | "illustrated";
export type AnalyticsEntityType = "author" | "paper" | "lab" | "global";
export type ModerationContentType = "paper" | "short" | "comment" | "account" | "lab" | "playlist";
export type ModerationSeverity = "low" | "medium" | "high";
export type ModerationReasonCategory =
  | "Misinformation Risk"
  | "Copyright"
  | "Harassment"
  | "Spam"
  | "Fraud";
export type ModerationSource =
  | "Community Report"
  | "Automated Detection"
  | "Expert Concern"
  | "Behavioral Signals"
  | "User Report";
export type ModerationStatus =
  | "Triage"
  | "Under Review"
  | "Escalated"
  | "Action Needed"
  | "Resolved";

export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  plan: UserPlan;
  institutionName: string | null;
};

export type AuthorProfile = {
  id: string;
  userId: string;
  fullName: string;
  title: string;
  institution: string;
  department: string;
  location: string;
  bio: string;
  avatarUrl: string;
  verified: boolean;
  reputationScore: number;
  followerCount: number;
  followingCount: number;
  endorsementCount: number;
  citationCount: number;
  totalViews: number;
  topics: string[];
  website: string;
  email: string;
  orcid: string;
};

export type Lab = {
  id: string;
  name: string;
  institution: string;
  description: string;
  verified: boolean;
  heroImageUrl: string;
  groupImageUrl: string;
  piName: string;
  tags: string[];
  followerCount: number;
  paperCount: number;
  datasetCount: number;
  endorsementCount: number;
  collaborationCount: number;
};

export type Paper = {
  id: string;
  title: string;
  slug: string;
  status?: "draft" | "processing" | "published" | "failed" | "archived";
  authors: string[];
  authorIds: string[];
  institution: string;
  sourceLabel: string;
  sourceType: PaperSourceType;
  doi: string | null;
  abstractPlain: string;
  summaryShort: string;
  tags: string[];
  thumbnailUrl: string;
  previewDurationSec: number;
  readUrl: string;
  verifiedDiscussion: boolean;
  trending: boolean;
  createdAtLabel: string;
  views: number;
  comments: number;
  endorsements: number;
  citationsTracked: number;
  claimsCount: number;
  limitationsCount: number;
};

export type Short = {
  id: string;
  paperId: string;
  title: string;
  previewImageUrl: string;
  durationSec: number;
  status: ShortStatus;
  style: ShortStyle;
  scriptText: string;
  watchCount: number;
  readClickCount: number;
};

export type Comment = {
  id: string;
  paperId: string;
  authorUserId?: string;
  authorName: string;
  authorRoleLabel: string;
  authorAffiliation: string;
  avatarUrl: string;
  body: string;
  createdAtLabel: string;
  expertBadge: boolean;
  authorResponse: boolean;
  highlighted: boolean;
  status?: "visible" | "hidden" | "removed";
  replyToId: string | null;
  likes: number;
  dislikes: number;
  replies: number;
  likedByCurrentUser?: boolean;
  dislikedByCurrentUser?: boolean;
};

export type AnalyticsMetricSet = {
  id: string;
  entityType: AnalyticsEntityType;
  entityId: string;
  periodLabel: string;
  views: number;
  watchTimeHours: number;
  readThroughRate: number;
  discussionActivity: number;
  endorsements: number;
  citationsTracked: number;
  followerGrowth: number;
};

export type ModerationCase = {
  id: string;
  contentType: ModerationContentType;
  contentTitle: string;
  contentOwner: string;
  reasonCategory: ModerationReasonCategory;
  reasonDetail: string;
  severity: ModerationSeverity;
  source: ModerationSource;
  status: ModerationStatus;
  ageLabel: string;
  notes: string;
  reportCount: number;
  doi: string | null;
};

export type TopicChip = {
  id: string;
  label: string;
};

export type TrendingTopic = {
  label: string;
  momentum: string;
};

export type ImpactSnapshot = {
  label: string;
  value: string;
  delta: string;
};

export type PaperDetailSeed = {
  paperId: string;
  plainSummary: string;
  keyClaims: string[];
  limitations: string[];
  methods: string[];
  figures: string[];
  reviews: string[];
};

export type LabDetailSeed = {
  labId: string;
  collaborators: string[];
  fundingSnapshot: string[];
  researchThemes: string[];
  openRoles: string[];
  upcomingEvents: string[];
};

export type UploadStudioSeed = {
  steps: string[];
  readinessChecklist: string[];
  categories: string[];
  visibilityOptions: Array<{
    label: string;
    description: string;
  }>;
  targetLengths: number[];
  toneOptions: string[];
  visualStyles: Array<{
    id: string;
    label: string;
    description: string;
    accentClass: string;
  }>;
  extractedClaims: string[];
  extractedLimitations: string[];
};

export type AnalyticsSupportSeed = {
  topContent: Array<{
    label: string;
    metric: string;
    value: string;
  }>;
  audienceByField: Array<{
    label: string;
    percentage: number;
  }>;
  audienceByRegion: Array<{
    label: string;
    percentage: number;
  }>;
  trafficSources: Array<{
    label: string;
    percentage: number;
  }>;
  insights: string[];
  recommendations: string[];
  comparisonNote: string;
};

export type ModerationSupportSeed = {
  filters: string[];
  policyGuidelines: string[];
  reviewerChecklist: string[];
};
