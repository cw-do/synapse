"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Bell, FlaskConical, FolderKanban, Home, LineChart, Search, Settings, ShieldCheck, Star, TrendingUp, Upload, UserRound, Users } from "lucide-react";
import { adminSideNavLinks, primarySideNavLinks, topNavLinks, workspaceSideNavLinks, type NavigationLink } from "@/lib/navigation";

type AppShellProps = {
  children: ReactNode;
  currentUser: {
    displayName: string;
    username: string;
  } | null;
};

export function AppShell({ children, currentUser }: AppShellProps) {
  const pathname = usePathname();
  const showAdminSection = pathname.startsWith("/admin/moderation");
  const isAuthRoute = pathname === "/sign-in" || pathname === "/sign-up";

  if (isAuthRoute) {
    return <div className="mx-auto flex min-h-screen w-full max-w-[1680px] items-center justify-center px-6 py-10">{children}</div>;
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1680px] items-center gap-6 px-6 py-4">
          <Link href="/discover" className="flex min-w-[220px] items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-accent to-teal text-white shadow-lg shadow-cyan-950/10">
              <FlaskConical size={20} />
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight">Synapse</div>
              <div className="text-xs uppercase tracking-[0.24em] text-muted">
                Research Intelligence
              </div>
            </div>
          </Link>

          <div className="hidden flex-1 items-center justify-center lg:flex">
            <label className="flex w-full max-w-xl items-center gap-3 rounded-full border border-border bg-surface px-4 py-3 text-sm text-muted shadow-sm">
              <Search size={16} />
              <span>Search papers, authors, labs, methods, and topics</span>
            </label>
          </div>

          <nav className="hidden items-center gap-2 xl:flex">
            {topNavLinks.map((link) => {
              const active = isActivePath(pathname, link);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-accent text-white"
                      : "text-muted hover:bg-surface-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:border-border-strong hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
            <Link href="/settings" className="flex items-center gap-3 rounded-full border border-border bg-surface px-3 py-2 transition hover:border-accent">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-strong text-accent-strong">
                <UserRound size={18} />
              </div>
              <div className="hidden pr-2 sm:block">
                <div className="text-sm font-medium">{currentUser?.displayName ?? "Account"}</div>
                <div className="text-xs text-muted">{currentUser ? `@${currentUser.username}` : "Profile settings"}</div>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1680px] gap-6 px-6 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="surface-card sticky top-[97px] hidden h-[calc(100vh-122px)] rounded-[28px] p-4 lg:block">
          <div className="flex h-full flex-col">
            <div className="px-3 pb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-muted">
                Navigation
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Core routes grouped for discovery, workspace flows, and trust operations.
              </p>
            </div>

            <nav className="flex flex-1 flex-col">
              <NavSection label="Browse" links={primarySideNavLinks} pathname={pathname} />
              <div className="my-4 border-t border-border" />
              <NavSection label="Workspace" links={workspaceSideNavLinks} pathname={pathname} />
              {showAdminSection ? (
                <>
                  <div className="my-4 border-t border-border" />
                  <NavSection label="Admin" links={adminSideNavLinks} pathname={pathname} />
                </>
              ) : null}
            </nav>

            <div className="mt-4 rounded-[24px] border border-dashed border-border-strong bg-linear-to-br from-accent-soft/55 to-teal-soft/65 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">
                {showAdminSection ? "Admin Context" : "Demo Context"}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                {showAdminSection
                  ? "Moderation actions now persist queue status changes and audit records for reviewer follow-through."
                  : "Core routes now prefer persisted Postgres data, with seed content remaining only as fallback while the remaining production surfaces are finished."}
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 pb-10">{children}</main>
      </div>
    </div>
  );
}

const iconMap = {
  analytics: LineChart,
  discover: Home,
  favorites: Star,
  following: Users,
  moderation: ShieldCheck,
  playlists: FolderKanban,
  reviews: TrendingUp,
  settings: Settings,
  trending: TrendingUp,
  upload: Upload,
};

function isActivePath(pathname: string, link: NavigationLink) {
  const matchPrefix = link.matchPrefix ?? link.href;
  return pathname === matchPrefix || pathname.startsWith(`${matchPrefix}/`);
}

type NavSectionProps = {
  label: string;
  links: NavigationLink[];
  pathname: string;
};

function NavSection({ label, links, pathname }: NavSectionProps) {
  return (
    <div className="space-y-2">
      <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-muted">{label}</p>
      <div className="space-y-1">
        {links.map((link) => {
          const active = isActivePath(pathname, link);
          const Icon = link.icon ? iconMap[link.icon] : null;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition ${
                active
                  ? "bg-accent text-white shadow-lg shadow-cyan-950/10"
                  : "text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {Icon ? <Icon size={18} /> : null}
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
