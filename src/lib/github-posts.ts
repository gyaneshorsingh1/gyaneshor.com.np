import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { PostCategory, PostFormat, PostLanguage } from "./types";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const IMAGES_DIR = path.join(process.cwd(), "public", "images", "posts");

const VALID_CATEGORIES = new Set<PostCategory>(["development", "youth-voice", "tutorials", "essays"]);
const VALID_FORMATS = new Set<PostFormat>(["article", "video", "reel", "guide"]);
const VALID_LANGUAGES = new Set<PostLanguage>(["en", "ne", "bilingual"]);

export interface ApiPostRecord {
  slug: string;
  title: string;
  date: string;
  updatedAt?: string;
  category: PostCategory;
  format: PostFormat;
  language: PostLanguage;
  excerpt: string;
  coverImage?: string;
  videoUrl?: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  author: string;
  content: string;
  filePath?: string;
  sha?: string;
}

export interface UpsertPostInput {
  title: string;
  slug?: string;
  date?: string;
  category?: string;
  format?: string;
  language?: string;
  excerpt?: string;
  coverImage?: string;
  videoUrl?: string;
  tags?: string[] | string;
  featured?: boolean;
  draft?: boolean;
  author?: string;
  content?: string;
  coverBase64?: string;
  coverExt?: string;
}

function getGithubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim() || "";
  const repo = (process.env.GITHUB_REPO || "gyaneshorsingh1/gyaneshor.com.np").trim();
  const branch = (process.env.GITHUB_BRANCH || "main").trim();
  return { token, repo, branch };
}

export function isGithubMode(): boolean {
  return Boolean(getGithubConfig().token);
}

function ensureConfigured(): { mode: "github" | "local" } {
  if (isGithubMode()) return { mode: "github" };
  if (process.env.NODE_ENV !== "production") return { mode: "local" };
  throw new Error("GITHUB_TOKEN is not configured in Vercel environment variables.");
}

export function slugify(input: string): string {
  const ascii = String(input || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  if (ascii.length >= 2) return ascii;
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `post-${datePart}-${Math.floor(Math.random() * 900 + 100)}`;
}

function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === "string" && value.trim()) {
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
    if (m) return m[1];
  }
  return new Date().toISOString().slice(0, 10);
}

function parseRawPost(fileName: string, raw: string, sha?: string): ApiPostRecord {
  const { data, content } = matter(raw);
  const fileSlug = fileName.replace(/\.(md|mdx)$/i, "");
  const slug = typeof data.slug === "string" && data.slug.trim() ? data.slug.trim() : fileSlug;
  const cat = String(data.category || "development").toLowerCase() as PostCategory;
  const fmt = String(data.format || "article").toLowerCase() as PostFormat;
  const lang = String(data.language || "en").toLowerCase() as PostLanguage;

  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    : typeof data.tags === "string"
      ? data.tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

  return {
    slug,
    title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : slug,
    date: normalizeDate(data.date),
    updatedAt: data.updatedAt ? normalizeDate(data.updatedAt) : undefined,
    category: VALID_CATEGORIES.has(cat) ? cat : "development",
    format: VALID_FORMATS.has(fmt) ? fmt : "article",
    language: VALID_LANGUAGES.has(lang) ? lang : "en",
    excerpt: typeof data.excerpt === "string" ? data.excerpt.trim() : "",
    coverImage: typeof data.coverImage === "string" && data.coverImage.trim() ? data.coverImage.trim() : undefined,
    videoUrl: typeof data.videoUrl === "string" && data.videoUrl.trim() ? data.videoUrl.trim() : undefined,
    tags,
    featured: Boolean(data.featured),
    draft: Boolean(data.draft),
    author: typeof data.author === "string" && data.author.trim() ? data.author.trim() : "Gyaneshor Singh",
    content: content.trim(),
    filePath: `content/posts/${fileName}`,
    sha,
  };
}

function buildMarkdown(input: UpsertPostInput, slug: string, isUpdate: boolean): { markdown: string; record: ApiPostRecord } {
  const title = String(input.title || "").trim();
  if (!title) throw new Error("Post title is required.");

  const today = new Date().toISOString().slice(0, 10);
  const date = normalizeDate(input.date);
  const rawCat = String(input.category || "development").toLowerCase() as PostCategory;
  const rawFmt = String(input.format || "article").toLowerCase() as PostFormat;
  const rawLang = String(input.language || "en").toLowerCase() as PostLanguage;

  const category = VALID_CATEGORIES.has(rawCat) ? rawCat : "development";
  const format = VALID_FORMATS.has(rawFmt) ? rawFmt : "article";
  const language = VALID_LANGUAGES.has(rawLang) ? rawLang : "en";

  const tags = Array.isArray(input.tags)
    ? input.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    : typeof input.tags === "string"
      ? input.tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

  const content = String(input.content || "").trim() || "Write your post content here.";
  const excerpt = String(input.excerpt || "").trim() || `${title} — notes from Gyaneshor Singh.`;
  const coverImage = typeof input.coverImage === "string" && input.coverImage.trim() ? input.coverImage.trim() : undefined;
  const videoUrl = typeof input.videoUrl === "string" && input.videoUrl.trim() ? input.videoUrl.trim() : undefined;
  const featured = Boolean(input.featured);
  const draft = Boolean(input.draft);
  const author = typeof input.author === "string" && input.author.trim() ? input.author.trim() : "Gyaneshor Singh";

  const frontmatter: Record<string, unknown> = {
    title,
    slug,
    date,
    ...(isUpdate ? { updatedAt: today } : {}),
    category,
    format,
    language,
    excerpt,
    ...(coverImage ? { coverImage } : {}),
    ...(videoUrl ? { videoUrl } : {}),
    tags,
    featured,
    draft,
    author,
  };

  const markdown = matter.stringify(`${content}\n`, frontmatter);
  return {
    markdown,
    record: {
      slug,
      title,
      date,
      updatedAt: isUpdate ? today : undefined,
      category,
      format,
      language,
      excerpt,
      coverImage,
      videoUrl,
      tags,
      featured,
      draft,
      author,
      content,
      filePath: `content/posts/${slug}.md`,
    },
  };
}

async function githubFetch(apiPath: string, init?: RequestInit): Promise<Response> {
  const { token, repo } = getGithubConfig();
  const url = `https://api.github.com/repos/${repo}${apiPath}`;
  return fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
}

async function getGithubFile(repoPath: string): Promise<{ sha: string; content: string } | null> {
  const { branch } = getGithubConfig();
  const encodedPath = repoPath.split("/").map(encodeURIComponent).join("/");
  const res = await githubFetch(`/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub GET ${repoPath} failed (${res.status}): ${errText}`);
  }
  const json = (await res.json()) as { sha: string; content: string };
  const decoded = Buffer.from(json.content || "", "base64").toString("utf8");
  return { sha: json.sha, content: decoded };
}

async function putGithubFile(repoPath: string, base64Content: string, message: string, sha?: string): Promise<string> {
  const { branch } = getGithubConfig();
  const encodedPath = repoPath.split("/").map(encodeURIComponent).join("/");
  const res = await githubFetch(`/contents/${encodedPath}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: base64Content,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub PUT ${repoPath} failed (${res.status}): ${errText}`);
  }
  const json = (await res.json()) as { content?: { sha?: string } };
  return json.content?.sha || "";
}

async function deleteGithubFile(repoPath: string, message: string, sha: string): Promise<void> {
  const { branch } = getGithubConfig();
  const encodedPath = repoPath.split("/").map(encodeURIComponent).join("/");
  const res = await githubFetch(`/contents/${encodedPath}`, {
    method: "DELETE",
    body: JSON.stringify({
      message,
      sha,
      branch,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub DELETE ${repoPath} failed (${res.status}): ${errText}`);
  }
}

export async function listApiPosts(): Promise<{ mode: "github" | "local"; posts: ApiPostRecord[] }> {
  const { mode } = ensureConfigured();

  if (mode === "github") {
    const { branch } = getGithubConfig();
    const res = await githubFetch(`/contents/content/posts?ref=${encodeURIComponent(branch)}`);
    if (res.status === 404) return { mode, posts: [] };
    if (!res.ok) {
      throw new Error(`GitHub list posts failed (${res.status}): ${await res.text()}`);
    }
    const items = (await res.json()) as Array<{ name: string; type: string; sha: string }>;
    const mdFiles = items.filter((item) => item.type === "file" && /\.(md|mdx)$/i.test(item.name) && !item.name.startsWith("_"));

    const posts = await Promise.all(
      mdFiles.map(async (item) => {
        const file = await getGithubFile(`content/posts/${item.name}`);
        if (!file) return null;
        return parseRawPost(item.name, file.content, file.sha);
      })
    );
    const clean = posts.filter((p): p is ApiPostRecord => p !== null);
    clean.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
    return { mode, posts: clean };
  }

  // Local dev fallback
  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const files = fs.readdirSync(POSTS_DIR).filter((f) => /\.(md|mdx)$/i.test(f) && !f.startsWith("_"));
  const posts = files.map((file) => parseRawPost(file, fs.readFileSync(path.join(POSTS_DIR, file), "utf8")));
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  return { mode, posts };
}

export async function getApiPost(slug: string): Promise<ApiPostRecord | null> {
  const { mode } = ensureConfigured();
  const safeSlug = slugify(slug);

  if (mode === "github") {
    const file = await getGithubFile(`content/posts/${safeSlug}.md`);
    if (!file) return null;
    return parseRawPost(`${safeSlug}.md`, file.content, file.sha);
  }

  const fullPath = path.join(POSTS_DIR, `${safeSlug}.md`);
  if (!fs.existsSync(fullPath)) return null;
  return parseRawPost(`${safeSlug}.md`, fs.readFileSync(fullPath, "utf8"));
}

export async function upsertApiPost(
  input: UpsertPostInput,
  existingSlug?: string
): Promise<{ mode: "github" | "local"; post: ApiPostRecord }> {
  const { mode } = ensureConfigured();
  const targetSlug = slugify(existingSlug || input.slug || input.title);
  let coverImage = input.coverImage;

  // Optional direct cover image upload via base64
  if (input.coverBase64 && input.coverBase64.trim()) {
    const cleanBase64 = input.coverBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "").trim();
    const rawExt = String(input.coverExt || ".png").toLowerCase();
    const ext = [".png", ".jpg", ".jpeg", ".webp", ".gif"].includes(rawExt) ? rawExt : ".png";
    const imgFileName = `${targetSlug}${ext}`;
    const imgRepoPath = `public/images/posts/${imgFileName}`;

    if (mode === "github") {
      const existingImg = await getGithubFile(imgRepoPath);
      await putGithubFile(imgRepoPath, cleanBase64, `blog: upload cover ${imgFileName}`, existingImg?.sha);
    } else {
      fs.mkdirSync(IMAGES_DIR, { recursive: true });
      fs.writeFileSync(path.join(IMAGES_DIR, imgFileName), Buffer.from(cleanBase64, "base64"));
    }
    coverImage = `/images/posts/${imgFileName}`;
  }

  const repoPath = `content/posts/${targetSlug}.md`;
  if (mode === "github") {
    const existing = await getGithubFile(repoPath);
    const { markdown, record } = buildMarkdown({ ...input, coverImage }, targetSlug, Boolean(existing));
    const action = record.draft ? "draft" : existing ? "update" : "publish";
    const newSha = await putGithubFile(
      repoPath,
      Buffer.from(markdown, "utf8").toString("base64"),
      `blog: ${action} ${targetSlug}`,
      existing?.sha
    );
    return { mode, post: { ...record, sha: newSha } };
  }

  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const localPath = path.join(POSTS_DIR, `${targetSlug}.md`);
  const exists = fs.existsSync(localPath);
  const { markdown, record } = buildMarkdown({ ...input, coverImage }, targetSlug, exists);
  fs.writeFileSync(localPath, markdown, "utf8");
  return { mode, post: record };
}

export async function deleteApiPost(slug: string): Promise<{ mode: "github" | "local"; deleted: boolean }> {
  const { mode } = ensureConfigured();
  const safeSlug = slugify(slug);
  const repoPath = `content/posts/${safeSlug}.md`;

  if (mode === "github") {
    const existing = await getGithubFile(repoPath);
    if (!existing) return { mode, deleted: false };
    await deleteGithubFile(repoPath, `blog: delete ${safeSlug}`, existing.sha);
    return { mode, deleted: true };
  }

  const localPath = path.join(POSTS_DIR, `${safeSlug}.md`);
  if (!fs.existsSync(localPath)) return { mode, deleted: false };
  fs.unlinkSync(localPath);
  return { mode, deleted: true };
}
