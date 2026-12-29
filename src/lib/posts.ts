import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { extractToc, renderMarkdown } from "./markdown";
import type { Post, PostCategory, PostFormat, PostLanguage, PostMeta } from "./types";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

const VALID_CATEGORIES = new Set<PostCategory>(["development", "youth-voice", "tutorials", "essays"]);
const VALID_FORMATS = new Set<PostFormat>(["article", "video", "reel", "guide"]);
const VALID_LANGUAGES = new Set<PostLanguage>(["en", "ne", "bilingual"]);

function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
    return value.trim();
  }
  return new Date().toISOString().slice(0, 10);
}

function getTodayInNepal(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isFutureScheduled(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && dateStr > getTodayInNepal();
}

function parseMeta(fileName: string, raw: string): { meta: PostMeta; content: string } {
  const { data, content } = matter(raw);
  const fileSlug = fileName.replace(/\.(md|mdx)$/i, "");
  const slug = typeof data.slug === "string" && data.slug.trim() ? data.slug.trim() : fileSlug;
  const rawCategory = String(data.category || "development").toLowerCase() as PostCategory;
  const rawFormat = String(data.format || "article").toLowerCase() as PostFormat;
  const rawLanguage = String(data.language || "en").toLowerCase() as PostLanguage;

  const stats = readingTime(content || "");
  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim()).filter(Boolean)
    : typeof data.tags === "string"
      ? data.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  const meta: PostMeta = {
    slug,
    title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : slug,
    date: normalizeDate(data.date),
    updatedAt: data.updatedAt ? normalizeDate(data.updatedAt) : undefined,
    category: VALID_CATEGORIES.has(rawCategory) ? rawCategory : "development",
    format: VALID_FORMATS.has(rawFormat) ? rawFormat : "article",
    language: VALID_LANGUAGES.has(rawLanguage) ? rawLanguage : "en",
    excerpt:
      typeof data.excerpt === "string" && data.excerpt.trim()
        ? data.excerpt.trim()
        : content
            .replace(/[#>*_`[\]()-]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 160),
    coverImage:
      typeof data.coverImage === "string" && data.coverImage.trim() ? data.coverImage.trim() : undefined,
    videoUrl: typeof data.videoUrl === "string" && data.videoUrl.trim() ? data.videoUrl.trim() : undefined,
    tags,
    featured: Boolean(data.featured),
    draft: Boolean(data.draft),
    author: typeof data.author === "string" && data.author.trim() ? data.author.trim() : "Gyaneshor Singh",
    readingTimeText: stats.text,
    readingTimeMinutes: Math.max(1, Math.ceil(stats.minutes)),
  };

  return { meta, content };
}

export function getPostFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs.readdirSync(POSTS_DIR).filter((file) => /\.(md|mdx)$/i.test(file) && !file.startsWith("_"));
}

export function getAllPostsMeta(options?: { includeDrafts?: boolean }): PostMeta[] {
  const includeDrafts = options?.includeDrafts ?? process.env.NODE_ENV === "development";
  const files = getPostFiles();

  const posts = files
    .map((file) => {
      const fullPath = path.join(POSTS_DIR, file);
      const raw = fs.readFileSync(fullPath, "utf8");
      return parseMeta(file, raw).meta;
    })
    .filter((post) => includeDrafts || (!post.draft && !isFutureScheduled(post.date)))
    .sort((a, b) => {
      const timeDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (timeDiff !== 0) return timeDiff;
      return a.title.localeCompare(b.title);
    });

  return posts;
}

export function getAllPostSlugs(options?: { includeDrafts?: boolean }): string[] {
  return getAllPostsMeta(options).map((post) => post.slug);
}

export async function getPostBySlug(slug: string, options?: { includeDrafts?: boolean }): Promise<Post | null> {
  const includeDrafts = options?.includeDrafts ?? process.env.NODE_ENV === "development";
  const files = getPostFiles();

  for (const file of files) {
    const fullPath = path.join(POSTS_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const parsed = parseMeta(file, raw);
    if (parsed.meta.slug === slug) {
      if (!includeDrafts && (parsed.meta.draft || isFutureScheduled(parsed.meta.date))) return null;
      const html = await renderMarkdown(parsed.content);
      const toc = extractToc(parsed.content);
      return {
        ...parsed.meta,
        content: parsed.content,
        html,
        toc,
      };
    }
  }

  return null;
}

export function getRelatedPosts(current: PostMeta, limit = 3): PostMeta[] {
  const all = getAllPostsMeta().filter((p) => p.slug !== current.slug);
  const scored = all.map((post) => {
    let score = 0;
    if (post.category === current.category) score += 3;
    const sharedTags = post.tags.filter((t) => current.tags.includes(t)).length;
    score += sharedTags * 2;
    if (post.language === current.language) score += 1;
    return { post, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(b.post.date).getTime() - new Date(a.post.date).getTime();
  });

  return scored.slice(0, limit).map((item) => item.post);
}

export function getCategoryCounts(): Record<PostCategory | "all", number> {
  const all = getAllPostsMeta();
  const counts: Record<PostCategory | "all", number> = {
    all: all.length,
    development: 0,
    "youth-voice": 0,
    tutorials: 0,
    essays: 0,
  };
  for (const post of all) {
    counts[post.category] += 1;
  }
  return counts;
}

export function getAllTags(): { tag: string; count: number }[] {
  const map = new Map<string, number>();
  for (const post of getAllPostsMeta()) {
    for (const tag of post.tags) {
      const normalized = tag.toLowerCase();
      map.set(normalized, (map.get(normalized) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function formatPostDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}
