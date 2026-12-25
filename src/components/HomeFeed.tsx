"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/lib/site";
import type { PostCategory, PostMeta } from "@/lib/types";
import { PostCard } from "./PostCard";

const FILTER_OPTIONS: Array<{ key: "all" | PostCategory; label: string }> = [
  { key: "all", label: "All Dispatches" },
  { key: "development", label: CATEGORIES.development.label },
  { key: "youth-voice", label: CATEGORIES["youth-voice"].label },
  { key: "tutorials", label: CATEGORIES.tutorials.label },
  { key: "essays", label: CATEGORIES.essays.label },
];

export function HomeFeed({ posts }: { posts: PostMeta[] }) {
  const [active, setActive] = useState<"all" | PostCategory>("all");

  const filtered = useMemo(() => {
    const list = active === "all" ? posts : posts.filter((p) => p.category === active);
    return list;
  }, [posts, active]);

  const lead = filtered[0];
  const rest = filtered.slice(1, 5);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter posts by track">
          {FILTER_OPTIONS.map((opt) => {
            const count =
              opt.key === "all" ? posts.length : posts.filter((p) => p.category === opt.key).length;
            if (opt.key !== "all" && count === 0) return null;
            const selected = active === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(opt.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition cursor-pointer ${
                  selected
                    ? opt.key === "youth-voice"
                      ? "border-[var(--vermilion)] bg-[var(--vermilion)] text-white"
                      : "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-soft)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                }`}
              >
                {opt.label}
                <span className="font-[family-name:var(--font-mono)] text-[11px] opacity-75">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <Link
          href={active === "all" ? "/blog/" : `/blog/?category=${active}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--cobalt)] transition hover:gap-2"
        >
          View full archive
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.16em] text-[var(--vermilion)]">
            Coming Soon
          </p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
            First dispatches are on the way
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
            New articles, development breakdowns, and youth-voice essays will appear right here as soon as they are published.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {lead && <PostCard post={lead} variant="featured" />}
          {rest.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
