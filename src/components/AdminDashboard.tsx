"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { CATEGORIES, FORMAT_LABELS, LANGUAGE_LABELS } from "@/lib/site";
import type { PostCategory, PostFormat, PostLanguage } from "@/lib/types";
import { CategoryBadge, LanguageBadge } from "./CategoryBadge";

interface LivePost {
  slug: string;
  title: string;
  date: string;
  category: PostCategory;
  format: PostFormat;
  language: PostLanguage;
  excerpt: string;
  coverImage?: string;
  videoUrl?: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  content: string;
}

interface FormState {
  originalSlug: string | null;
  slug: string;
  title: string;
  date: string;
  category: PostCategory;
  format: PostFormat;
  language: PostLanguage;
  excerpt: string;
  coverImage: string;
  videoUrl: string;
  tags: string;
  featured: boolean;
  draft: boolean;
  content: string;
}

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

function emptyForm(): FormState {
  return {
    originalSlug: null,
    slug: "",
    title: "",
    date: new Date().toISOString().slice(0, 10),
    category: "youth-voice",
    format: "article",
    language: "en",
    excerpt: "",
    coverImage: "",
    videoUrl: "",
    tags: "",
    featured: false,
    draft: false,
    content: "",
  };
}

export function AdminDashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [ownerId, setOwnerId] = useState("");
  const [mode, setMode] = useState<"github" | "local">("github");
  const [posts, setPosts] = useState<LivePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function loadPosts() {
    setLoading(true);
    try {
      const res = await fetch("/api/posts", { credentials: "include" });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        mode?: "github" | "local";
        posts?: LivePost[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setStatusMsg({ ok: false, text: data.error || "Failed to load posts." });
        return;
      }
      setMode(data.mode || "github");
      setPosts(data.posts || []);
    } catch {
      setStatusMsg({ ok: false, text: "Network error while loading posts." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/login");
          return;
        }
        const data = (await res.json()) as { id?: string };
        setOwnerId(data.id || "admin");
        setAuthorized(true);
        await loadPosts();
      })
      .catch(() => router.replace("/login"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    router.replace("/login");
  }

  function startNew() {
    setSlugTouched(false);
    setEditing(emptyForm());
    setStatusMsg(null);
  }

  function startEdit(post: LivePost) {
    setSlugTouched(true);
    setEditing({
      originalSlug: post.slug,
      slug: post.slug,
      title: post.title,
      date: post.date,
      category: post.category,
      format: post.format,
      language: post.language,
      excerpt: post.excerpt,
      coverImage: post.coverImage || "",
      videoUrl: post.videoUrl || "",
      tags: post.tags.join(", "),
      featured: post.featured,
      draft: post.draft,
      content: post.content,
    });
    setStatusMsg(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    setStatusMsg(null);

    try {
      const targetSlug = editing.slug.trim() || slugify(editing.title);
      const isEdit = Boolean(editing.originalSlug);
      const endpoint = isEdit ? `/api/posts/${encodeURIComponent(editing.originalSlug!)}` : "/api/posts";
      const res = await fetch(endpoint, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: editing.title.trim(),
          slug: targetSlug,
          date: editing.date,
          category: editing.category,
          format: editing.format,
          language: editing.language,
          excerpt: editing.excerpt.trim(),
          coverImage: editing.coverImage.trim(),
          videoUrl: editing.videoUrl.trim(),
          tags: editing.tags,
          featured: editing.featured,
          draft: editing.draft,
          content: editing.content,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatusMsg({ ok: false, text: data.error || "Failed to save post." });
        return;
      }
      setStatusMsg({ ok: true, text: data.message || "Post saved!" });
      setEditing(null);
      await loadPosts();
    } catch {
      setStatusMsg({ ok: false, text: "Network error while saving post." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(post: LivePost) {
    if (!window.confirm(`Delete "${post.title}"? This removes content/posts/${post.slug}.md.`)) return;
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(post.slug)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatusMsg({ ok: false, text: data.error || "Failed to delete post." });
        return;
      }
      setStatusMsg({ ok: true, text: data.message || "Post deleted." });
      await loadPosts();
    } catch {
      setStatusMsg({ ok: false, text: "Network error while deleting post." });
    }
  }

  if (!authorized) {
    return (
      <div className="py-24 text-center text-sm text-[var(--ink-muted)]">Checking owner session...</div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--cobalt)]">
            Signed in as {ownerId} · {mode === "github" ? "Live GitHub API" : "Local Disk Mode"}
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
            onClick={loadPosts}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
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

      {statusMsg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            statusMsg.ok
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
          }`}
        >
          {statusMsg.ok && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
              {editing.originalSlug ? "Edit Post" : "Publish New Post"}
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
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 font-[family-name:var(--font-mono)] text-xs text-[var(--ink)] outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as PostCategory })}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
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
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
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
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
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
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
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
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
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
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Cover Image Path / URL
              </label>
              <input
                type="text"
                value={editing.coverImage}
                onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })}
                placeholder="/images/posts/..."
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Video / Reel URL (optional)
              </label>
              <input
                type="url"
                value={editing.videoUrl}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                placeholder="https://youtube.com/watch?v=..."
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Markdown Content
              </label>
              <textarea
                rows={10}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-[family-name:var(--font-mono)] text-sm text-[var(--ink)] outline-none focus:border-[var(--cobalt)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
            <div className="flex items-center gap-4 text-xs font-medium text-[var(--ink-soft)]">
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

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--cobalt)] px-6 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editing.draft ? "Save Draft" : editing.originalSlug ? "Update & Publish" : "Publish Post"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[var(--ink-muted)]">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
            No posts yet
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">Click New Post to publish your first article.</p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          {posts.map((post) => (
            <div
              key={post.slug}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={post.category} />
                  <LanguageBadge language={post.language} />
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

              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={`/blog/${post.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  title="Open live post"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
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
