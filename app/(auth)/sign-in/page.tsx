import Link from "next/link";
import { signInAction } from "@/app/(auth)/actions";

type SignInPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const { error } = await searchParams;

  return (
    <section className="mx-auto max-w-md rounded-[32px] border border-border bg-white p-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Account</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Sign in to Synapse</h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        Use a real account to upload papers, comment on discussion threads, and manage your profile.
      </p>

      {error ? (
        <div className="mt-5 rounded-[20px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error === "credentials" ? "Incorrect email or password." : "Please check the form and try again."}
        </div>
      ) : null}

      <form action={signInAction} className="mt-6 space-y-4">
        <label className="block">
          <div className="text-sm font-medium text-foreground">Email</div>
          <input
            type="email"
            name="email"
            className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
            placeholder="you@lab.edu"
            required
          />
        </label>
        <label className="block">
          <div className="text-sm font-medium text-foreground">Password</div>
          <input
            type="password"
            name="password"
            className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
            placeholder="Minimum 8 characters"
            required
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-[22px] bg-accent px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-accent-strong"
        >
          Sign in
        </button>
      </form>

      <p className="mt-5 text-sm text-muted">
        No account yet?{" "}
        <Link href="/sign-up" className="font-semibold text-accent">
          Create one
        </Link>
      </p>
    </section>
  );
}
