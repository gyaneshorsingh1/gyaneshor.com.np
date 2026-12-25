import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { PostMeta } from "@/lib/types";
import { CategoryBadge, FormatBadge, LanguageBadge } from "./CategoryBadge";

function formatShortDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export function PostCard({ post, variant = "default" }: { post: PostMeta; variant?: "featured" | "default" | "compact" }) {
  const isYouth = post.category === "youth-voice";
  const accentBorder = isYouth ? "hover:border-[var(--vermilion)]/50" : "hover:border-[var(--cobalt)]/50";
  const accentBar = isYouth ? "bg-[var(--vermilion)]" : post.category === "tutorials" ? "bg-[var(--emerald)]" : post.category === "essays" ? "bg-[var(--amber)]" : "bg-[var(--cobalt)]";

  if (variant === "featured") {
    return (
      <article
        className={`group relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition duration-200 ${accentBorder} hover:shadow-lg`}
      >
        <div className={`h-1.5 w-full ${accentBar}`} />
        <div className={`grid gap-6 p-6 sm:p-8 ${post.coverImage ? "lg:grid-cols-12 lg:items-center" : ""}`}>
          {post.coverImage && (
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] lg:col-span-5">
              <img
                src={post.coverImage}
                alt={post.title}
                className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
          )}
          <div className={post.coverImage ? "lg:col-span-7" : ""}>
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={post.category} />
              <FormatBadge format={post.format} />
              <LanguageBadge language={post.language} />
              {post.draft && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                  Draft
                </span>
              )}
            </div>

            <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-3xl">
              <Link
                href={`/blog/${post.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline decoration-2 underline-offset-4"
              >
                {post.title}
              </Link>
            </h3>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--ink-soft)]">
              {post.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
              <div className="flex items-center gap-3 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                <time dateTime={post.date}>{formatShortDate(post.date)}</time>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readingTimeText}
                </span>
              </div>

              <Link
                href={`/blog/${post.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)] transition group-hover:translate-x-0.5"
              >
                Read post
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group flex items-start justify-between gap-4 border-b border-[var(--border)] py-5 last:border-b-0">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={post.category} />
            <LanguageBadge language={post.language} />
            <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--ink-muted)]">
              {formatShortDate(post.date)}
            </span>
          </div>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold leading-snug text-[var(--ink)]">
            <Link
              href={`/blog/${post.slug}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[var(--cobalt)]"
            >
              {post.title}
            </Link>
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-[var(--ink-soft)]">{post.excerpt}</p>
        </div>
        <Link
          href={`/blog/${post.slug}/`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Read ${post.title}`}
          className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-soft)] transition group-hover:border-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-[var(--bg)]"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </article>
    );
  }

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-200 ${accentBorder} hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div className={`h-1 w-full ${accentBar}`} />
      {post.coverImage && (
        <Link
          href={`/blog/${post.slug}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="block overflow-hidden border-b border-[var(--border)]"
        >
          <img
            src={post.coverImage}
            alt={post.title}
            className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={post.category} />
          <FormatBadge format={post.format} />
          <LanguageBadge language={post.language} />
          {post.draft && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-amber-600 dark:text-amber-400">
              Draft
            </span>
          )}
        </div>

        <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold leading-snug tracking-tight text-[var(--ink)]">
          <Link
            href={`/blog/${post.slug}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline decoration-2 underline-offset-4"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--ink-soft)] line-clamp-3">
          {post.excerpt}
        </p>

        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--ink-muted)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3.5 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <time dateTime={post.date}>{formatShortDate(post.date)}</time>
            <span>·</span>
            <span>{post.readingTimeText}</span>
          </div>
          <Link
            href={`/blog/${post.slug}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[var(--ink)] transition group-hover:translate-x-0.5"
          >
            Read
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
