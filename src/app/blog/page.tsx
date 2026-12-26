import { Suspense } from "react";
import type { Metadata } from "next";
import { BlogArchive } from "@/components/BlogArchive";
import { getAllPostsMeta, getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog & Content Archive",
  description:
    "Explore all articles, guides, video notes, and youth-voice essays by Gyaneshor Singh — in English and Nepali.",
};

export default function BlogPage() {
  const posts = getAllPostsMeta();
  const tags = getAllTags();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 border-b border-[var(--border)] pb-8">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.16em] text-[var(--cobalt)]">
            Archive · {posts.length} Posts
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            Blog &amp; Creator Notes
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[var(--ink-soft)]">
            Everything I publish across software development, tutorials, and youth voice—searchable by topic,
            language, format, and tag.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
            Loading posts...
          </div>
        }
      >
        <BlogArchive posts={posts} tags={tags} />
      </Suspense>
    </div>
  );
}
