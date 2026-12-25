"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  Edit3,
  Info,
  LogOut,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { clearOwnerSession, getOwnerSession } from "@/lib/auth";
import { CATEGORIES, FORMAT_LABELS, LANGUAGE_LABELS } from "@/lib/site";
import type { PostCategory, PostFormat, PostLanguage, PostMeta } from "@/lib/types";
import { CategoryBadge, LanguageBadge } from "./CategoryBadge";

interface EditablePost {
  id: string;
  slug: string;
  title: string;
  date: string;
  category: PostCategory;
  format: PostFormat;
  language: PostLanguage;
  excerpt: string;
  tags: string;
  videoUrl: string;
  featured: boolean;
  draft: boolean;
  content: string;
  source: "repo" | "local";
}

const LOCAL_POSTS_KEY = "gyaneshor_admin_local_posts_v1";

function slugify(input: string): string {
  const ascii = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return ascii.length >= 2 ? ascii : `post-${Date.now().toString(36)}`;
}

function toMarkdownFile(post: EditablePost): string {
  const tagsArr = post.tags
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .map((t) => JSON.stringify(t));

  const lines = [
    "---",
    `title: ${JSON.stringify(post.title.trim())}`,
    `slug: ${JSON.stringify(post.slug.trim() || slugify(post.title))}`,
    `date: ${JSON.stringify(post.date)}`,
    `category: ${JSON.stringify(post.category)}`,
    `format: ${JSON.stringify(post.format)}`,
    `language: ${JSON.stringify(post.language)}`,
    `excerpt: ${JSON.stringify(post.excerpt.trim() || post.title.trim())}`,
    ...(post.videoUrl.trim() ? [`videoUrl: ${JSON.stringify(post.videoUrl.trim())}`] : []),
    `tags: [${tagsArr.join(", ")}]`,
    `featured: ${post.featured ? "true" : "false"}`,
    `draft: ${post.draft ? "true" : "false"}`,
    `author: "Gyaneshor Singh"`,
    "---",
    "",
    post.content.trim() || "Write your post content here.",
    "",
  ];
  return lines.join("\n");
}

function emptyPost(): EditablePost {
  return {
    id: `local-${Date.now().toString(36)}`,
    slug: "",
    title: "",
    date: new Date().toISOString().slice(0, 10),
    category: "development",
    format: "article",
    language: "en",
    excerpt: "",
    tags: "",
    videoUrl: "",
    featured: false,
    draft: false,
    content: "",
    source: "local",
  };
}

export function AdminDashboard({ repoPosts }: { repoPosts: PostMeta[] }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [ownerId, setOwnerId] = useState("");
  const [localPosts, setLocalPosts] = useState<EditablePost[]>([]);
  const [editing, setEditing] = useState<EditablePost | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const session = getOwnerSession();
    if (!session) {
      router.replace("/login/");
      return;
    }
    setOwnerId(session.id);
    setAuthorized(true);
    try {
      const saved = localStorage.getItem(LOCAL_POSTS_KEY);
      if (saved) setLocalPosts(JSON.parse(saved) as EditablePost[]);
    } catch {
      // ignore invalid storage
    }
  }, [router]);

  function persistLocal(next: EditablePost[]) {
    setLocalPosts(next);
    try {
      localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  const allPosts = useMemo<EditablePost[]>(() => {
    const mappedRepo: EditablePost[] = repoPosts.map((p) => ({
      id: `repo-${p.slug}`,
      slug: p.slug,
      title: p.title,
      date: p.date,
      category: p.category,
      format: p.format,
      language: p.language,
      excerpt: p.excerpt,
      tags: p.tags.join(", "),
      videoUrl: p.videoUrl || "",
      featured: p.featured,
      draft: p.draft,
      content: "",
      source: "repo",
    }));
    const localSlugs = new Set(localPosts.map((p) => p.slug));
    const filteredRepo = mappedRepo.filter((p) => !localSlugs.has(p.slug));
    return [...localPosts, ...filteredRepo].sort((a, b) => b.date.localeCompare(a.date));
  }, [repoPosts, localPosts]);

  function handleSignOut() {
    clearOwnerSession();
    router.replace("/login/");
  }

  function startNew() {
    setSlugTouched(false);
    setEditing(emptyPost());
    setStatusMsg("");
  }

  function startEdit(post: EditablePost) {
    setSlugTouched(true);
    setEditing({ ...post });
    setStatusMsg("");
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const normalized: EditablePost = {
      ...editing,
      slug: slugify(editing.slug || editing.title),
      source: "local",
    };
    const exists = localPosts.some((p) => p.id === normalized.id || p.slug === normalized.slug);
    const next = exists
      ? localPosts.map((p) => (p.id === normalized.id || p.slug === normalized.slug ? normalized : p))
      : [normalized, ...localPosts];
    persistLocal(next);
    setStatusMsg(`Saved "${normalized.title}" locally. Download .md or copy to add it to content/posts/.`);
    setEditing(null);
  }

  function handleDelete(post: EditablePost) {
    if (post.source === "repo") {
      setStatusMsg(`"${post.slug}.md" lives in content/posts/. Delete it via VS Code extension or chat command.`);
      return;
    }
    const next = localPosts.filter((p) => p.id !== post.id);
    persistLocal(next);
    setStatusMsg(`Deleted local draft "${post.title}".`);
  }

  function handleDownload(post: EditablePost) {
    const md = toMarkdownFile(post);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${post.slug || slugify(post.title)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyMarkdown(post: EditablePost) {
    try {
      await navigator.clipboard.writeText(toMarkdownFile(post));
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  }

  if (!authorized) {
    return (
      <div className="py-24 text-center text-sm text-[var(--ink-muted)]">Checking owner session...</div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--cobalt)]">
            Signed in as {ownerId}
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)]">
            Blog Posts Manager
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startNew}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Post
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--vermilion)] hover:text-[var(--vermilion)] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-xs leading-relaxed text-[var(--ink-soft)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cobalt)]" />
        <p>
          <strong>Static Export Mode:</strong> Posts created or edited here save in your browser (
          <code>localStorage</code>). Use <strong>Download .md</strong> to drop files into{" "}
          <code>content/posts/</code>, or use your local editor extension / AI chat to publish directly to Git.
        </p>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      {/* Composer Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
              {localPosts.some((p) => p.id === editing.id) ? "Edit Post" : "Create Post"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
              aria-label="Close composer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Title
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing({
                    ...editing,
                    title,
                    slug: slugTouched ? editing.slug : slugify(title),
                  });
                }}
                placeholder="Post title (English or नेपाली)"
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Slug
              </label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setEditing({ ...editing, slug: e.target.value });
                }}
                placeholder="auto-generated"
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 font-[family-name:var(--font-mono)] text-xs text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as PostCategory })}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none"
              >
                {(Object.keys(CATEGORIES) as PostCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORIES[key].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Format
              </label>
              <select
                value={editing.format}
                onChange={(e) => setEditing({ ...editing, format: e.target.value as PostFormat })}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none"
              >
                {(Object.keys(FORMAT_LABELS) as PostFormat[]).map((key) => (
                  <option key={key} value={key}>
                    {FORMAT_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Language
              </label>
              <select
                value={editing.language}
                onChange={(e) => setEditing({ ...editing, language: e.target.value as PostLanguage })}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none"
              >
                {(Object.keys(LANGUAGE_LABELS) as PostLanguage[]).map((key) => (
                  <option key={key} value={key}>
                    {LANGUAGE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Date
              </label>
              <input
                type="date"
                value={editing.date}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Excerpt
              </label>
              <input
                type="text"
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                placeholder="Short summary..."
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
              />
            </div>

            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={editing.tags}
                onChange={(e) => setEditing({ ...editing, tags: e.target.value })}
                placeholder="nextjs, nepal, youth-voice"
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none"
              />
            </div>

            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Optional YouTube / Video URL
              </label>
              <input
                type="url"
                value={editing.videoUrl}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                placeholder="https://youtube.com/watch?v=..."
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Markdown Content
              </label>
              <textarea
                rows={8}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                placeholder="Write your post in Markdown..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-[family-name:var(--font-mono)] text-sm text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--ink-soft)]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                Featured
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.draft}
                  onChange={(e) => setEditing({ ...editing, draft: e.target.checked })}
                />
                Save as draft
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleDownload(editing)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--ink)] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download .md
              </button>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--cobalt)] px-5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
              >
                Save Post
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Post List */}
      {allPosts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
            No posts yet
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Click <strong>New Post</strong> to start drafting right here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          {allPosts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={post.category} />
                  <LanguageBadge language={post.language} />
                  <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[var(--ink-muted)]">
                    {post.source === "local" ? "Browser Local" : "Repo File"}
                  </span>
                  {post.draft && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-600 dark:text-amber-400">
                      Draft
                    </span>
                  )}
                </div>
                <h3 className="mt-2 truncate font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
                  {post.title}
                </h3>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  {post.date} · /blog/{post.slug}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(post)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyMarkdown(post)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {copiedId === post.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedId === post.id ? "Copied" : "Copy .md"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(post)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  .md
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  aria-label={`Delete ${post.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink-muted)] hover:border-red-500/40 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
