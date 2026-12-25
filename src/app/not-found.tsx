import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-28 text-center">
      <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.2em] text-[var(--vermilion)]">
        404 · Not Found
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[var(--ink)] sm:text-5xl">
        Page doesn&apos;t exist
      </h1>
      <p className="mt-4 text-base text-[var(--ink-soft)]">
        The post or page you&apos;re looking for may have moved or been saved as a draft.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-2.5 text-sm font-semibold text-[var(--bg)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back Home
        </Link>
        <Link
          href="/blog/"
          className="rounded-full border border-[var(--border-strong)] px-6 py-2.5 text-sm font-semibold text-[var(--ink)]"
        >
          Browse Blog
        </Link>
      </div>
    </div>
  );
}
