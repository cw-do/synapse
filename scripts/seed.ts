import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  analyticsMetricSets as analyticsMetricSetsTable,
  authorProfiles as authorProfilesTable,
  comments as commentsTable,
  cvEntries as cvEntriesTable,
  favorites as favoritesTable,
  follows as followsTable,
  labMembers as labMembersTable,
  labs as labsTable,
  moderationCases as moderationCasesTable,
  paperAssets as paperAssetsTable,
  paperAuthors as paperAuthorsTable,
  paperDetails as paperDetailsTable,
  papers as papersTable,
  paperTags as paperTagsTable,
  playlists as playlistsTable,
  playlistItems as playlistItemsTable,
  uploadJobs as uploadJobsTable,
  users as usersTable,
} from "@/lib/db/schema";
import {
  analyticsMetricSets,
  authorProfiles,
  comments,
  labs,
  moderationCases,
  paperDetails,
  papers,
  shorts,
} from "@/lib/data/seed";
import { hashPassword } from "@/lib/auth/password";

async function main() {
  await db.execute(sql`
    TRUNCATE TABLE
      analytics_metric_sets,
      moderation_cases,
      playlist_items,
      playlists,
      favorites,
      comments,
      upload_jobs,
      paper_assets,
      paper_details,
      paper_tags,
      paper_authors,
      papers,
      lab_members,
      labs,
      cv_entries,
      author_profiles,
      follows,
      users
    RESTART IDENTITY CASCADE
  `);

  const passwordHash = await hashPassword("synapse123!");
  const userIdMap = new Map<string, string>();
  const profileIdMap = new Map<string, string>();
  const labIdMap = new Map<string, string>();
  const paperIdMap = new Map<string, string>();

  const baseUsers = [
    ...authorProfiles.map((profile) => ({
      legacyId: profile.userId,
      username: profile.id,
      displayName: profile.fullName,
      email: profile.email,
      institutionName: profile.institution,
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
      role: "researcher" as const,
    })),
    {
      legacyId: "commenter-priya-sato",
      username: "priya-sato",
      displayName: "Dr. Priya Sato",
      email: "priya.sato@synapse-demo.dev",
      institutionName: "Bay Ridge Genomics",
      bio: "Structural biology reviewer focused on model calibration and experimental comparators.",
      avatarUrl: "/ui_concept/2.png",
      role: "researcher" as const,
    },
    {
      legacyId: "commenter-lena-hoffman",
      username: "lena-hoffman",
      displayName: "Dr. Lena Hoffman",
      email: "lena.hoffman@synapse-demo.dev",
      institutionName: "Atlas Wet Lab",
      bio: "Computational biologist working on translational evaluation for discovery pipelines.",
      avatarUrl: "/ui_concept/3.png",
      role: "researcher" as const,
    },
    {
      legacyId: "moderator-ian-patel",
      username: "ian-patel",
      displayName: "Ian Patel",
      email: "ian.patel@synapse-demo.dev",
      institutionName: "Synapse Trust & Safety",
      bio: "Moderator account for production operations flows.",
      avatarUrl: "/ui_concept/3.png",
      role: "moderator" as const,
    },
  ];

  for (const user of baseUsers) {
    const [createdUser] = await db
      .insert(usersTable)
      .values({
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        passwordHash,
        institutionName: user.institutionName,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        role: user.role,
        status: "active",
      })
      .returning({ id: usersTable.id });

    userIdMap.set(user.legacyId, createdUser.id);
  }

  for (const profile of authorProfiles) {
    const [createdProfile] = await db
      .insert(authorProfilesTable)
      .values({
        userId: userIdMap.get(profile.userId)!,
        fullName: profile.fullName,
        headline: profile.title,
        title: profile.title,
        institution: profile.institution,
        department: profile.department,
        location: profile.location,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        verified: profile.verified,
        website: profile.website,
        emailPublic: profile.email,
        orcid: profile.orcid,
        topics: profile.topics,
      })
      .returning({ id: authorProfilesTable.id });

    profileIdMap.set(profile.id, createdProfile.id);

    await db.insert(cvEntriesTable).values([
      {
        authorProfileId: createdProfile.id,
        sectionType: "appointment",
        title: profile.title,
        organization: profile.institution,
        description: profile.bio,
        sortOrder: 1,
      },
      {
        authorProfileId: createdProfile.id,
        sectionType: "media",
        title: "Synapse launch profile",
        organization: "Synapse",
        description: `Topics: ${profile.topics.join(", ")}`,
        sortOrder: 2,
      },
    ]);
  }

  for (const lab of labs) {
    const piProfile = authorProfiles.find((author) => author.fullName === lab.piName);
    const piUserId = piProfile ? userIdMap.get(piProfile.userId)! : userIdMap.get("moderator-ian-patel")!;
    const [createdLab] = await db
      .insert(labsTable)
      .values({
        slug: lab.id,
        name: lab.name,
        institution: lab.institution,
        description: lab.description,
        verified: lab.verified,
        heroImageUrl: lab.heroImageUrl,
        groupImageUrl: lab.groupImageUrl,
        website: `https://synapse-demo.dev/labs/${lab.id}`,
        location: piProfile?.location ?? null,
        createdByUserId: piUserId,
      })
      .returning({ id: labsTable.id });

    labIdMap.set(lab.id, createdLab.id);

    if (piProfile) {
      await db.insert(labMembersTable).values({
        labId: createdLab.id,
        userId: userIdMap.get(piProfile.userId)!,
        roleLabel: "Principal Investigator",
        isAdmin: true,
      });
    }
  }

  for (const paper of papers) {
    const primaryAuthorId = paper.authorIds[0];
    const ownerProfile = authorProfiles.find((author) => author.id === primaryAuthorId);
    const detail = paperDetails.find((item) => item.paperId === paper.id);
    const short = shorts.find((item) => item.paperId === paper.id);
    const [createdPaper] = await db
      .insert(papersTable)
      .values({
        slug: paper.slug,
        ownerUserId: ownerProfile ? userIdMap.get(ownerProfile.userId)! : userIdMap.get("moderator-ian-patel")!,
        primaryAuthorProfileId: ownerProfile ? profileIdMap.get(ownerProfile.id)! : null,
        labId: labIdMap.get("open-materials-discovery-lab") ?? null,
        title: paper.title,
        abstractPlain: paper.abstractPlain,
        summaryShort: paper.summaryShort,
        sourceType: paper.sourceType === "uploaded" ? "uploaded" : "external_import",
        sourceLabel: paper.sourceLabel,
        doi: paper.doi,
        institution: paper.institution,
        status: "published",
        visibility: "public",
        readUrl: `/papers/${paper.slug}`,
        thumbnailUrl: paper.thumbnailUrl,
        previewDurationSec: short?.durationSec ?? paper.previewDurationSec,
        verifiedDiscussion: paper.verifiedDiscussion,
        publishedAt: new Date(),
      })
      .returning({ id: papersTable.id });

    paperIdMap.set(paper.id, createdPaper.id);

    await db.insert(paperAuthorsTable).values(
      paper.authors.map((authorName, index) => {
        const matchedProfile = authorProfiles.find((author) => author.fullName === authorName);

        return {
          paperId: createdPaper.id,
          authorProfileId: matchedProfile ? profileIdMap.get(matchedProfile.id)! : null,
          displayName: authorName,
          affiliation: matchedProfile?.institution ?? paper.institution,
          sortOrder: index,
        };
      }),
    );

    await db.insert(paperTagsTable).values(
      paper.tags.map((tag) => ({
        paperId: createdPaper.id,
        tag,
      })),
    );

    if (detail) {
      await db.insert(paperDetailsTable).values({
        paperId: createdPaper.id,
        plainLanguageSummary: detail.plainSummary,
        keyClaims: detail.keyClaims,
        limitations: detail.limitations,
        figures: detail.figures,
        methods: detail.methods,
        reviews: detail.reviews,
        generatedAt: new Date(),
      });
    }

    await db.insert(paperAssetsTable).values([
      {
        paperId: createdPaper.id,
        assetType: "thumbnail",
        storageKey: paper.thumbnailUrl,
        mimeType: "image/png",
        fileSizeBytes: 0,
      },
      {
        paperId: createdPaper.id,
        assetType: "preview_image",
        storageKey: short?.previewImageUrl ?? paper.thumbnailUrl,
        mimeType: "image/png",
        fileSizeBytes: 0,
      },
    ]);

    await db.insert(uploadJobsTable).values({
      paperId: createdPaper.id,
      uploadedByUserId: ownerProfile ? userIdMap.get(ownerProfile.userId)! : userIdMap.get("moderator-ian-patel")!,
      status: "complete",
      step: "generate_preview",
    });
  }

  const commentUserLookup: Record<string, string> = {
    "Dr. Alex Chen": userIdMap.get("user-alex-chen")!,
    "Dr. Miguel Torres": userIdMap.get("user-ian-patel")!,
    "Dr. Priya Sato": userIdMap.get("commenter-priya-sato")!,
    "Dr. Lena Hoffman": userIdMap.get("commenter-lena-hoffman")!,
  };

  const commentIdMap = new Map<string, string>();
  for (const comment of comments.filter((item) => !item.replyToId)) {
    const [createdComment] = await db
      .insert(commentsTable)
      .values({
        paperId: paperIdMap.get(comment.paperId)!,
        authorUserId: commentUserLookup[comment.authorName] ?? userIdMap.get("moderator-ian-patel")!,
        body: comment.body,
        highlighted: comment.highlighted,
        status: "visible",
      })
      .returning({ id: commentsTable.id });

    commentIdMap.set(comment.id, createdComment.id);
  }

  for (const comment of comments.filter((item) => item.replyToId)) {
    const [createdComment] = await db
      .insert(commentsTable)
      .values({
        paperId: paperIdMap.get(comment.paperId)!,
        authorUserId: commentUserLookup[comment.authorName] ?? userIdMap.get("moderator-ian-patel")!,
        parentCommentId: commentIdMap.get(comment.replyToId!)!,
        body: comment.body,
        highlighted: comment.highlighted,
        status: "visible",
      })
      .returning({ id: commentsTable.id });

    commentIdMap.set(comment.id, createdComment.id);
  }

  await db.insert(followsTable).values([
    {
      followerUserId: userIdMap.get("user-alex-chen")!,
      targetType: "author",
      targetId: profileIdMap.get("fatima-rahman")!,
    },
    {
      followerUserId: userIdMap.get("user-alex-chen")!,
      targetType: "lab",
      targetId: labIdMap.get("open-materials-discovery-lab")!,
    },
  ]);

  const [createdPlaylist] = await db
    .insert(playlistsTable)
    .values({
      userId: userIdMap.get("user-alex-chen")!,
      slug: "must-read-this-week",
      title: "Must Read This Week",
      description: "A working queue of papers to review before the next lab meeting.",
      visibility: "public",
    })
    .returning({ id: playlistsTable.id });

  await db.insert(playlistItemsTable).values(
    papers.slice(0, 3).map((paper, index) => ({
      playlistId: createdPlaylist.id,
      paperId: paperIdMap.get(paper.id)!,
      note: index === 0 ? "Discuss this first." : null,
      sortOrder: index,
    })),
  );

  await db.insert(favoritesTable).values(
    papers.slice(0, 2).map((paper) => ({
      userId: userIdMap.get("user-alex-chen")!,
      paperId: paperIdMap.get(paper.id)!,
    })),
  );

  await db.insert(analyticsMetricSetsTable).values(
    analyticsMetricSets.map((metric) => ({
      entityType: metric.entityType,
      entityId:
        metric.entityType === "paper"
          ? metric.entityId
          : metric.entityType === "lab"
            ? metric.entityId
            : metric.entityType === "author"
              ? metric.entityId
              : "global",
      periodLabel: metric.periodLabel,
      views: metric.views,
      watchTimeHours: metric.watchTimeHours,
      readThroughRate: metric.readThroughRate,
      discussionActivity: metric.discussionActivity,
      endorsements: metric.endorsements,
      citationsTracked: metric.citationsTracked,
      followerGrowth: metric.followerGrowth,
    })),
  );

  await db.insert(moderationCasesTable).values(
    moderationCases.map((item) => ({
      contentType: (
        item.contentType === "account"
          ? "account"
          : item.contentType === "comment"
            ? "comment"
            : "paper"
      ) as "account" | "comment" | "paper",
      contentId:
        item.contentType === "paper"
          ? paperIdMap.get("paper-replication-maps")!
          : item.contentType === "comment"
            ? commentIdMap.get("comment-1")!
            : userIdMap.get("moderator-ian-patel")!,
      contentTitle: item.contentTitle,
      contentOwnerId:
        item.contentOwner === "Dr. Alex Chen"
          ? userIdMap.get("user-alex-chen")!
          : item.contentOwner === "Dr. Fatima Rahman"
            ? userIdMap.get("user-fatima-rahman")!
            : null,
      reasonCategory: item.reasonCategory.toLowerCase().replaceAll(" ", "_") as
        | "misinformation_risk"
        | "copyright"
        | "harassment"
        | "spam"
        | "fraud",
      reasonDetail: item.reasonDetail,
      severity: item.severity,
      source: item.source.toLowerCase().replaceAll(" ", "_") as
        | "community_report"
        | "automated_detection"
        | "expert_concern"
        | "behavioral_signals"
        | "user_report",
      status: item.status.toLowerCase().replaceAll(" ", "_") as
        | "triage"
        | "under_review"
        | "escalated"
        | "action_needed"
        | "resolved",
      notes: item.notes,
      reportCount: item.reportCount,
    })),
  );

  console.log("Seed complete.");
  console.log(`Users: ${baseUsers.length}`);
  console.log(`Profiles: ${authorProfiles.length}`);
  console.log(`Labs: ${labs.length}`);
  console.log(`Papers: ${papers.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    process.exit(0);
  });
