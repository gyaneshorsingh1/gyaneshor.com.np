"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, ShieldAlert } from "lucide-react";
import { createOwnerSession, getOwnerSession, verifyOwnerCredentials } from "@/lib/auth";

export function LoginForm() {
  const router = useRouter();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (getOwnerSession()) {
      router.replace("/admin/");
    }
  }, [router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const ok = await verifyOwnerCredentials(id, password);
      if (!ok) {
        setError("Invalid ID or password.");
        setSubmitting(false);
        return;
      }
      createOwnerSession(id);
      router.replace("/admin/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to verify credentials in this browser.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-7 shadow-sm sm:p-9">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--cobalt-soft)] text-[var(--cobalt)]">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--ink)]">
            Owner Login
          </h1>
          <p className="text-xs text-[var(--ink-muted)]">Private access for Gyaneshor Singh</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label
            htmlFor="owner-id"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            Login ID
          </label>
          <input
            id="owner-id"
            name="id"
            type="text"
            autoComplete="username"
            required
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="Enter your ID"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--cobalt)]"
          />
        </div>

        <div>
          <label
            htmlFor="owner-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="owner-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-3.5 pr-11 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--cobalt)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--ink-muted)] transition hover:text-[var(--ink)] cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Static preview gate only. Because this site is built with static export, replace this with real
          server-side auth before storing sensitive data or deploying publicly.
        </p>
      </div>
    </div>
  );
}
