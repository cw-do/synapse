import { eq } from "drizzle-orm";
import { signOutAction } from "@/app/(auth)/actions";
import {
  addCvEntryAction,
  addLabMemberAction,
  assignPaperToLabAction,
  createLabAction,
  deleteCvEntryAction,
  removeLabMemberAction,
  removePaperFromLabAction,
  updateCvEntryAction,
  updateLabAction,
  updateProfileAction,
} from "@/app/settings/actions";
import { db } from "@/lib/db/client";
import { cvEntries, labMembers, labs, papers, users } from "@/lib/db/schema";
import { ensureAuthorProfileForUser } from "@/lib/auth/profile";
import { requireSessionUser } from "@/lib/auth/session";

type SettingsPageProps = {
  searchParams: Promise<{
    updated?: string;
    error?: string;
  }>;
};

function formatDate(value: string | null) {
  if (!value) {
    return null;
  }

  return new Date(value).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const currentUser = await requireSessionUser();
  const { updated, error } = await searchParams;
  const profile = await ensureAuthorProfileForUser(currentUser.id);

  const profileCvEntries = await db.select().from(cvEntries).where(eq(cvEntries.authorProfileId, profile.id)).orderBy(cvEntries.sortOrder);
  const ownedPapers = await db
    .select({
      id: papers.id,
      slug: papers.slug,
      title: papers.title,
      labId: papers.labId,
      status: papers.status,
    })
    .from(papers)
    .where(eq(papers.ownerUserId, currentUser.id));

  const userLabs = await db
    .select({
      id: labs.id,
      slug: labs.slug,
      name: labs.name,
      description: labs.description,
      institution: labs.institution,
      location: labs.location,
      website: labs.website,
      verified: labs.verified,
      isAdmin: labMembers.isAdmin,
      roleLabel: labMembers.roleLabel,
    })
    .from(labMembers)
    .innerJoin(labs, eq(labMembers.labId, labs.id))
    .where(eq(labMembers.userId, currentUser.id));

  const labsWithMembers = await Promise.all(
    userLabs.map(async (lab) => ({
      ...lab,
      members: await db
        .select({
          userId: users.id,
          username: users.username,
          displayName: users.displayName,
          roleLabel: labMembers.roleLabel,
          isAdmin: labMembers.isAdmin,
        })
        .from(labMembers)
        .innerJoin(users, eq(labMembers.userId, users.id))
        .where(eq(labMembers.labId, lab.id)),
      papers: await db
        .select({
          id: papers.id,
          title: papers.title,
          slug: papers.slug,
        })
        .from(papers)
        .where(eq(papers.labId, lab.id)),
    })),
  );

  return (
    <section className="page-stack">
      <div className="surface-card rounded-[32px] p-8 lg:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Settings</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Profile, CV, and lab management</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          This protected workspace now owns your persisted researcher profile, living CV entries, lab operations, and paper ownership controls.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_340px]">
        <div className="space-y-6">
          <form action={updateProfileAction} className="surface-card rounded-[28px] p-6">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <div className="text-sm font-medium text-foreground">Display name</div>
                <input
                  type="text"
                  name="displayName"
                  defaultValue={currentUser.displayName}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                  required
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Institution</div>
                <input
                  type="text"
                  name="institutionName"
                  defaultValue={currentUser.institutionName ?? profile.institution ?? ""}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Headline</div>
                <input
                  type="text"
                  name="headline"
                  defaultValue={profile.headline ?? ""}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Title</div>
                <input
                  type="text"
                  name="title"
                  defaultValue={profile.title ?? ""}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Department</div>
                <input
                  type="text"
                  name="department"
                  defaultValue={profile.department ?? ""}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Location</div>
                <input
                  type="text"
                  name="location"
                  defaultValue={profile.location ?? ""}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Website</div>
                <input
                  type="url"
                  name="website"
                  defaultValue={profile.website ?? ""}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Public email</div>
                <input
                  type="email"
                  name="emailPublic"
                  defaultValue={profile.emailPublic ?? currentUser.email}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">ORCID</div>
                <input
                  type="text"
                  name="orcid"
                  defaultValue={profile.orcid ?? ""}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Topics</div>
                <input
                  type="text"
                  name="topics"
                  defaultValue={profile.topics.join(", ")}
                  className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
                />
              </label>
            </div>

            <label className="mt-5 block">
              <div className="text-sm font-medium text-foreground">Avatar URL</div>
              <input
                type="url"
                name="avatarUrl"
                defaultValue={currentUser.avatarUrl ?? profile.avatarUrl ?? ""}
                className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
              />
            </label>

            <label className="mt-5 block">
              <div className="text-sm font-medium text-foreground">Bio</div>
              <textarea
                name="bio"
                defaultValue={currentUser.bio ?? profile.bio ?? ""}
                rows={6}
                className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm leading-7 outline-none transition focus:border-accent"
              />
            </label>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="submit" className="rounded-[22px] bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong">
                Save profile
              </button>
              <button formAction={signOutAction} type="submit" className="rounded-[22px] border border-border bg-white px-5 py-3 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent">
                Sign out
              </button>
            </div>
          </form>

          <div className="surface-card rounded-[28px] p-6">
            <h2 className="text-xl font-semibold tracking-tight">Living CV</h2>
            <p className="mt-2 text-sm leading-7 text-muted">Add, edit, or remove structured profile entries that show up on your author page.</p>

            <div className="mt-5 space-y-4">
              {profileCvEntries.map((entry) => (
                <form key={entry.id} action={updateCvEntryAction} className="rounded-[20px] border border-border bg-surface-muted p-4">
                  <input type="hidden" name="entryId" value={entry.id} />
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Section</div>
                      <div className="mt-2 rounded-[14px] border border-border bg-white px-3 py-2 text-sm text-foreground">{entry.sectionType}</div>
                    </label>
                    <label className="block">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Title</div>
                      <input name="title" defaultValue={entry.title} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" required />
                    </label>
                    <label className="block">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Organization</div>
                      <input name="organization" defaultValue={entry.organization ?? ""} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                    </label>
                    <label className="block">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Date range</div>
                      <div className="mt-2 flex gap-3">
                        <input type="date" name="startDate" defaultValue={entry.startDate ?? ""} className="w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                        <input type="date" name="endDate" defaultValue={entry.endDate ?? ""} className="w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                      </div>
                    </label>
                    <label className="block md:col-span-2">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Description</div>
                      <textarea name="description" defaultValue={entry.description ?? ""} rows={3} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-3 text-sm leading-7" />
                    </label>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-muted">
                      {[formatDate(entry.startDate), formatDate(entry.endDate)].filter(Boolean).join(" - ") || "No dates set"}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button type="submit" className="rounded-[18px] border border-border bg-white px-4 py-2.5 text-sm font-semibold">
                        Update entry
                      </button>
                      <button formAction={deleteCvEntryAction} type="submit" className="rounded-[18px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
                        Delete
                      </button>
                    </div>
                  </div>
                </form>
              ))}
            </div>

            <form action={addCvEntryAction} className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="block">
                <div className="text-sm font-medium text-foreground">Section</div>
                <select name="sectionType" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm">
                  {["appointment", "publication", "award", "grant", "talk", "media", "service", "education"].map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Title</div>
                <input name="title" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm" required />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Organization</div>
                <input name="organization" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm" />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Start date</div>
                <input type="date" name="startDate" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm" />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">End date</div>
                <input type="date" name="endDate" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm" />
              </label>
              <label className="block md:col-span-2">
                <div className="text-sm font-medium text-foreground">Description</div>
                <textarea name="description" rows={3} className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm leading-7" />
              </label>
              <div className="md:col-span-2">
                <button type="submit" className="rounded-[22px] bg-accent px-5 py-3 text-sm font-semibold text-white">
                  Add CV entry
                </button>
              </div>
            </form>
          </div>

          <div className="surface-card rounded-[28px] p-6">
            <h2 className="text-xl font-semibold tracking-tight">Labs</h2>
            <p className="mt-2 text-sm leading-7 text-muted">Create labs, manage memberships, and associate owned papers with a research group.</p>

            <div className="mt-5 space-y-5">
              {labsWithMembers.map((lab) => (
                <div key={lab.id} className="rounded-[22px] border border-border bg-surface-muted p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-lg font-semibold tracking-tight">{lab.name}</div>
                      <div className="mt-1 text-sm text-muted">{lab.institution} · {lab.roleLabel}</div>
                    </div>
                    <a href={`/labs/${lab.slug}`} className="text-sm font-semibold text-accent">
                      View lab
                    </a>
                  </div>

                  {lab.isAdmin ? (
                    <form action={updateLabAction} className="mt-4 grid gap-4 md:grid-cols-2">
                      <input type="hidden" name="labId" value={lab.id} />
                      <label className="block">
                        <div className="text-sm font-medium text-foreground">Lab name</div>
                        <input name="name" defaultValue={lab.name} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" required />
                      </label>
                      <label className="block">
                        <div className="text-sm font-medium text-foreground">Institution</div>
                        <input name="institution" defaultValue={lab.institution ?? ""} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                      </label>
                      <label className="block">
                        <div className="text-sm font-medium text-foreground">Location</div>
                        <input name="location" defaultValue={lab.location ?? ""} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                      </label>
                      <label className="block">
                        <div className="text-sm font-medium text-foreground">Website</div>
                        <input name="website" defaultValue={lab.website ?? ""} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                      </label>
                      <label className="block md:col-span-2">
                        <div className="text-sm font-medium text-foreground">Description</div>
                        <textarea name="description" defaultValue={lab.description} rows={3} className="mt-2 w-full rounded-[16px] border border-border bg-white px-4 py-3 text-sm leading-7" required />
                      </label>
                      <div className="md:col-span-2">
                        <button type="submit" className="rounded-[18px] border border-border bg-white px-4 py-2.5 text-sm font-semibold">
                          Update lab
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="mt-3 text-sm leading-7 text-muted">{lab.description}</p>
                  )}

                  <div className="mt-4 space-y-2">
                    {lab.members.map((member) => (
                      <div key={`${lab.id}-${member.userId}`} className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-border bg-white px-4 py-3 text-sm text-muted">
                        <div>
                          <span className="font-semibold text-foreground">{member.displayName}</span> @{member.username} · {member.roleLabel}
                          {member.isAdmin ? " · admin" : ""}
                        </div>
                        {lab.isAdmin && member.userId !== currentUser.id ? (
                          <form action={removeLabMemberAction}>
                            <input type="hidden" name="labId" value={lab.id} />
                            <input type="hidden" name="memberUserId" value={member.userId} />
                            <button type="submit" className="rounded-[16px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                              Remove
                            </button>
                          </form>
                        ) : null}
                      </div>
                    ))}
                  </div>

                  {lab.isAdmin ? (
                    <>
                      <form action={addLabMemberAction} className="mt-4 flex flex-wrap gap-3">
                        <input type="hidden" name="labId" value={lab.id} />
                        <input name="username" placeholder="username" className="rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                        <input name="roleLabel" placeholder="Role label" className="rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm" />
                        <select name="isAdmin" className="rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm">
                          <option value="false">Member</option>
                          <option value="true">Admin</option>
                        </select>
                        <button type="submit" className="rounded-[18px] border border-border bg-white px-4 py-2.5 text-sm font-semibold">
                          Add or update member
                        </button>
                      </form>

                      <div className="mt-5 rounded-[18px] border border-border bg-white p-4">
                        <div className="text-sm font-semibold text-foreground">Lab papers</div>
                        <div className="mt-3 space-y-2">
                          {lab.papers.length ? (
                            lab.papers.map((paper) => (
                              <div key={paper.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-surface-muted px-3 py-3 text-sm">
                                <a href={`/papers/${paper.slug}`} className="font-medium text-foreground">
                                  {paper.title}
                                </a>
                                <form action={removePaperFromLabAction}>
                                  <input type="hidden" name="labId" value={lab.id} />
                                  <input type="hidden" name="paperId" value={paper.id} />
                                  <button type="submit" className="rounded-[16px] border border-border bg-white px-3 py-2 text-xs font-semibold">
                                    Remove from lab
                                  </button>
                                </form>
                              </div>
                            ))
                          ) : (
                            <div className="text-sm text-muted">No papers associated yet.</div>
                          )}
                        </div>

                        <form action={assignPaperToLabAction} className="mt-4 flex flex-wrap gap-3">
                          <input type="hidden" name="labId" value={lab.id} />
                          <select name="paperId" className="rounded-[16px] border border-border bg-white px-4 py-2.5 text-sm">
                            {ownedPapers.map((paper) => (
                              <option key={paper.id} value={paper.id}>
                                {paper.title}
                              </option>
                            ))}
                          </select>
                          <button type="submit" className="rounded-[18px] border border-border bg-white px-4 py-2.5 text-sm font-semibold">
                            Associate paper
                          </button>
                        </form>
                      </div>
                    </>
                  ) : null}
                </div>
              ))}
            </div>

            <form action={createLabAction} className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="block">
                <div className="text-sm font-medium text-foreground">Lab name</div>
                <input name="name" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm" required />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Institution</div>
                <input name="institution" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm" />
              </label>
              <label className="block">
                <div className="text-sm font-medium text-foreground">Location</div>
                <input name="location" className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm" />
              </label>
              <label className="block md:col-span-2">
                <div className="text-sm font-medium text-foreground">Description</div>
                <textarea name="description" rows={3} className="mt-2 w-full rounded-[18px] border border-border bg-white px-4 py-3 text-sm leading-7" required />
              </label>
              <div className="md:col-span-2">
                <button type="submit" className="rounded-[22px] bg-accent px-5 py-3 text-sm font-semibold text-white">
                  Create lab
                </button>
              </div>
            </form>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="surface-card rounded-[28px] p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Signed in as</div>
            <div className="mt-3 text-lg font-semibold tracking-tight">{currentUser.displayName}</div>
            <div className="mt-2 text-sm text-muted">{currentUser.email}</div>
          </div>

          {updated ? (
            <div className="surface-card rounded-[28px] border border-teal/30 bg-teal-soft p-5 text-sm text-teal">
              Update applied: {updated}
            </div>
          ) : null}
          {error ? (
            <div className="surface-card rounded-[28px] border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
              Action could not be completed: {error}
            </div>
          ) : null}

          <div className="surface-card rounded-[28px] p-5">
            <div className="text-sm font-semibold text-foreground">Owned papers</div>
            <div className="mt-4 space-y-3">
              {ownedPapers.map((paper) => (
                <div key={paper.id} className="rounded-[18px] border border-border bg-surface-muted px-4 py-4 text-sm text-muted">
                  <div className="font-semibold text-foreground">{paper.title}</div>
                  <div className="mt-1">Status: {paper.status}</div>
                  <div className="mt-1">Lab linked: {paper.labId ? "Yes" : "No"}</div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
