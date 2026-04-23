import {
  analyticsMetricSets,
  analyticsSupportSeed,
  authorProfiles,
  comments,
  impactSnapshots,
  labDetails,
  labs,
  moderationCases,
  moderationSupportSeed,
  paperDetails,
  papers,
  shorts,
  topicChips,
  trendingTopics,
  uploadStudioSeed,
} from "@/lib/data/seed";

export function getTopicChips() {
  return topicChips;
}

export function getTrendingTopics() {
  return trendingTopics;
}

export function getImpactSnapshots() {
  return impactSnapshots;
}

export function getDiscoverFeedPapers() {
  return papers;
}

export function getTrendingPapers() {
  return papers.filter((paper) => paper.trending);
}

export function getPaperById(paperId: string) {
  return papers.find((paper) => paper.id === paperId || paper.slug === paperId);
}

export function getPaperDetailById(paperId: string) {
  return paperDetails.find((detail) => detail.paperId === paperId);
}

export function getShortByPaperId(paperId: string) {
  return shorts.find((short) => short.paperId === paperId);
}

export function getCommentsForPaper(paperId: string) {
  return comments.filter((comment) => comment.paperId === paperId);
}

export function getRelatedPapers(paperId: string) {
  const paper = getPaperById(paperId);

  if (!paper) {
    return [];
  }

  return papers
    .filter((candidate) => candidate.id !== paper.id)
    .filter((candidate) => candidate.tags.some((tag) => paper.tags.includes(tag)))
    .slice(0, 3);
}

export function getAuthorById(authorId: string) {
  return authorProfiles.find((author) => author.id === authorId);
}

export function getTopAuthors() {
  return [...authorProfiles].sort((left, right) => right.reputationScore - left.reputationScore).slice(0, 3);
}

export function getPapersByAuthorId(authorId: string) {
  return papers.filter((paper) => paper.authorIds.includes(authorId));
}

export function getLabById(labId: string) {
  return labs.find((lab) => lab.id === labId);
}

export function getLabDetailById(labId: string) {
  return labDetails.find((detail) => detail.labId === labId);
}

export function getPapersByLabId(labId: string) {
  const lab = getLabById(labId);

  if (!lab) {
    return [];
  }

  return papers.filter(
    (paper) => paper.institution === lab.name || paper.authors.includes(lab.piName) || paper.tags.some((tag) => lab.tags.includes(tag)),
  );
}

export function getAnalyticsSummary() {
  return analyticsMetricSets.find((metricSet) => metricSet.entityType === "global" && metricSet.entityId === "global");
}

export function getAnalyticsForEntity(entityType: "author" | "paper" | "lab", entityId: string) {
  return analyticsMetricSets.find(
    (metricSet) => metricSet.entityType === entityType && metricSet.entityId === entityId,
  );
}

export function getAnalyticsSupport() {
  return analyticsSupportSeed;
}

export function getModerationCases() {
  return moderationCases;
}

export function getModerationSupport() {
  return moderationSupportSeed;
}

export function getUploadStudioSeed() {
  return uploadStudioSeed;
}

export function getSavedPapers() {
  return papers.slice(0, 3);
}

export function getFollowingFeed() {
  return papers.filter((paper) => paper.authorIds.includes("alex-chen") || paper.authorIds.includes("fatima-rahman"));
}

export function getReviewHighlights() {
  return comments.filter((comment) => comment.highlighted);
}
