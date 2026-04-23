import { signOutAction } from "@/app/(auth)/actions";
import { updateProfileAction } from "@/app/settings/actions";
import { requireSessionUser } from "@/lib/auth/session";

type SettingsPageProps = {
  searchParams: Promise<{
    updated?: string;
    error?: string;
  }>;
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const currentUser = await requireSessionUser();
  const { updated, error } = await searchParams;

  return (
    <section className="page-stack">
      <div className="surface-card rounded-[32px] p-8 lg:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Settings</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Profile and account</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          This is the first protected account surface in the production transition. It owns the persisted user profile that later CV, lab, upload, and comment flows will build on.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_320px]">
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
                defaultValue={currentUser.institutionName ?? ""}
                className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
              />
            </label>
          </div>

          <label className="mt-5 block">
            <div className="text-sm font-medium text-foreground">Avatar URL</div>
            <input
              type="url"
              name="avatarUrl"
              defaultValue={currentUser.avatarUrl ?? ""}
              className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
            />
          </label>

          <label className="mt-5 block">
            <div className="text-sm font-medium text-foreground">Bio</div>
            <textarea
              name="bio"
              defaultValue={currentUser.bio ?? ""}
              rows={6}
              className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm leading-7 outline-none transition focus:border-accent"
            />
          </label>

          {updated ? (
            <div className="mt-5 rounded-[18px] border border-teal/30 bg-teal-soft px-4 py-3 text-sm text-teal">
              Profile updated.
            </div>
          ) : null}
          {error ? (
            <div className="mt-5 rounded-[18px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Please provide a valid display name.
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-[22px] bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-strong"
            >
              Save profile
            </button>
            <button
              formAction={signOutAction}
              type="submit"
              className="rounded-[22px] border border-border bg-white px-5 py-3 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent"
            >
              Sign out
            </button>
          </div>
        </form>

        <aside className="space-y-5">
          <div className="surface-card rounded-[28px] p-5">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Signed in as</div>
            <div className="mt-3 text-lg font-semibold tracking-tight">{currentUser.displayName}</div>
            <div className="mt-2 text-sm text-muted">{currentUser.email}</div>
          </div>

          <div className="surface-card rounded-[28px] p-5">
            <div className="text-sm font-semibold text-foreground">Production transition note</div>
            <p className="mt-3 text-sm leading-7 text-muted">
              This page is intentionally narrow. It establishes persisted user state before living CV, lab management, favorites, and upload ownership are moved off the seeded demo layer.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
