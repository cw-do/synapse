import Link from "next/link";
import { signUpAction } from "@/app/(auth)/actions";

type SignUpPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const { error } = await searchParams;

  return (
    <section className="mx-auto max-w-md rounded-[32px] border border-border bg-white p-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-accent">Create account</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Join Synapse</h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        Start with a user account, then build your living CV, lab presence, and publication workflow on top of it.
      </p>

      {error ? (
        <div className="mt-5 rounded-[20px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error === "exists" ? "An account already exists for that email or username." : "Please complete every field with a valid password."}
        </div>
      ) : null}

      <form action={signUpAction} className="mt-6 space-y-4">
        <label className="block">
          <div className="text-sm font-medium text-foreground">Display name</div>
          <input
            type="text"
            name="displayName"
            className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
            placeholder="Dr. Maya Patel"
            required
          />
        </label>
        <label className="block">
          <div className="text-sm font-medium text-foreground">Username</div>
          <input
            type="text"
            name="username"
            className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
            placeholder="maya-patel"
            required
          />
        </label>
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
            minLength={8}
            className="mt-2 w-full rounded-[18px] border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent"
            placeholder="Minimum 8 characters"
            required
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-[22px] bg-accent px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-accent-strong"
        >
          Create account
        </button>
      </form>

      <p className="mt-5 text-sm text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-accent">
          Sign in
        </Link>
      </p>
    </section>
  );
}
