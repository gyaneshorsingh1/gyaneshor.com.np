"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, FORMAT_LABELS, LANGUAGE_LABELS } from "@/lib/site";
import type { PostCategory, PostFormat, PostLanguage, PostMeta } from "@/lib/types";
import { PostCard } from "./PostCard";

export function BlogArchive({
  posts,
  tags,
}: {
  posts: PostMeta[];
  tags: { tag: string; count: number }[];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | PostCategory>("all");
  const [language, setLanguage] = useState<"all" | PostLanguage>("all");
  const [format, setFormat] = useState<"all" | PostFormat>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sort, setSort] = useState<"newest" | "oldest" | "shortest">("newest");

  useEffect(() => {
    const paramCat = searchParams.get("category") as PostCategory | null;
    const paramTag = searchParams.get("tag");
    if (paramCat && paramCat in CATEGORIES) {
      setCategory(paramCat);
    }
    if (paramTag) {
      setSelectedTag(paramTag.toLowerCase());
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = posts.filter((post) => {
      if (category !== "all" && post.category !== category) return false;
      if (language !== "all" && post.language !== language) return false;
      if (format !== "all" && post.format !== format) return false;
      if (selectedTag && !post.tags.map((t) => t.toLowerCase()).includes(selectedTag)) return false;
      if (q) {
        const hay = `${post.title} ${post.excerpt} ${post.category} ${post.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...result];
    if (sort === "oldest") {
      sorted.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sort === "shortest") {
      sorted.sort((a, b) => a.readingTimeMinutes - b.readingTimeMinutes);
    } else {
      sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    return sorted;
  }, [posts, query, category, language, format, selectedTag, sort]);

  const hasFilters =
    query.trim() !== "" || category !== "all" || language !== "all" || format !== "all" || selectedTag !== null;

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setLanguage("all");
    setFormat("all");
    setSelectedTag(null);
    setSort("newest");
  }

  return (
    <div className="space-y-8">
      {/* Search + Controls */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, youth voice notes, tags..."
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition focus:border-[var(--cobalt)]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as "all" | PostLanguage)}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
            >
              <option value="all">All Languages</option>
              {(Object.keys(LANGUAGE_LABELS) as PostLanguage[]).map((key) => (
                <option key={key} value={key}>
                  {LANGUAGE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by format"
              value={format}
              onChange={(e) => setFormat(e.target.value as "all" | PostFormat)}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
            >
              <option value="all">All Formats</option>
              {(Object.keys(FORMAT_LABELS) as PostFormat[]).map((key) => (
                <option key={key} value={key}>
                  {FORMAT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort posts"
              value={sort}
              onChange={(e) => setSort(e.target.value as "newest" | "oldest" | "shortest")}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="shortest">Quick Reads</option>
            </select>
          </div>
        </div>

        {/* Category pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
              category === "all"
                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--border-strong)]"
            }`}
          >
            All ({posts.length})
          </button>
          {(Object.keys(CATEGORIES) as PostCategory[]).map((key) => {
            const count = posts.filter((p) => p.category === key).length;
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? key === "youth-voice"
                      ? "border-[var(--vermilion)] bg-[var(--vermilion)] text-white"
                      : "border-[var(--cobalt)] bg-[var(--cobalt)] text-white"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--border-strong)]"
                }`}
              >
                {CATEGORIES[key].label} ({count})
              </button>
            );
          })}

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-[var(--vermilion)] transition hover:bg-[var(--vermilion-soft)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        {/* Popular tags */}
        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-4">
            <span className="mr-1 inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              <SlidersHorizontal className="h-3 w-3" />
              Tags:
            </span>
            {tags.slice(0, 14).map((item) => {
              const active = selectedTag === item.tag;
              return (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : item.tag)}
                  className={`rounded-full px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] transition cursor-pointer ${
                    active
                      ? "bg-[var(--ink)] text-[var(--bg)]"
                      : "bg-[var(--surface-muted)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  }`}
                >
                  #{item.tag} <span className="opacity-60">{item.count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-[family-name:var(--font-mono)]">
        <span>
          Showing {filtered.length} of {posts.length} post{posts.length === 1 ? "" : "s"}
        </span>
        {selectedTag && <span>Filtered by #{selectedTag}</span>}
      </div>

      {/* Results Grid */}
      {posts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-20 text-center">
          <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.16em] text-[var(--cobalt)]">
            Fresh Canvas
          </p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
            No posts published yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-muted)]">
            Articles, tutorials, and youth-voice essays will show up here as soon as they are published.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
            No matching posts found
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Try clearing your search term or switching categories.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-medium text-[var(--bg)] cursor-pointer"
          >
            Show all posts
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
