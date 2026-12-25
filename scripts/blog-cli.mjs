#!/usr/bin/env node
/**
 * Local Blog CLI for www.gyaneshor.com.np
 * Used by you, the local code editor extension, and AI agent commands.
 *
 * Commands:
 *   node scripts/blog-cli.mjs list [--drafts|--published|--category <cat>|--json]
 *   node scripts/blog-cli.mjs new --title "..." [options]
 *   node scripts/blog-cli.mjs publish <slug>
 *   node scripts/blog-cli.mjs unpublish <slug>
 *   node scripts/blog-cli.mjs delete <slug>
 *   node scripts/blog-cli.mjs validate
 */

import fs from "fs";
import path from "path";
import matter from "gray-matter";

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, "content", "posts");
const IMAGES_DIR = path.join(ROOT, "public", "images", "posts");

const VALID_CATEGORIES = ["development", "youth-voice", "tutorials", "essays"];
const VALID_FORMATS = ["article", "video", "reel", "guide"];
const VALID_LANGUAGES = ["en", "ne", "bilingual"];

function ensureDirs() {
  fs.mkdirSync(POSTS_DIR, { recursive: true });
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positionals.push(token);
    }
  }
  return { positionals, flags };
}

function slugify(input) {
  const ascii = String(input || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  if (ascii.length >= 2) return ascii;
  return `post-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(Math.random() * 900 + 100)}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function listPosts(flags) {
  ensureDirs();
  const files = fs.readdirSync(POSTS_DIR).filter((f) => /\.(md|mdx)$/i.test(f) && !f.startsWith("_"));
  let posts = files.map((file) => {
    const fullPath = path.join(POSTS_DIR, file);
    const { data } = matter(fs.readFileSync(fullPath, "utf8"));
    return {
      file,
      slug: data.slug || file.replace(/\.(md|mdx)$/i, ""),
      title: data.title || file,
      date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || ""),
      category: data.category || "development",
      format: data.format || "article",
      language: data.language || "en",
      draft: Boolean(data.draft),
      featured: Boolean(data.featured),
      tags: Array.isArray(data.tags) ? data.tags : [],
    };
  });

  if (flags.drafts) posts = posts.filter((p) => p.draft);
  if (flags.published) posts = posts.filter((p) => !p.draft);
  if (flags.category) posts = posts.filter((p) => p.category === flags.category);

  posts.sort((a, b) => b.date.localeCompare(a.date));

  if (flags.json) {
    console.log(JSON.stringify(posts, null, 2));
    return;
  }

  if (posts.length === 0) {
    console.log("No posts found.");
    return;
  }

  console.log(`\nFound ${posts.length} post(s):\n`);
  for (const p of posts) {
    const status = p.draft ? "DRAFT" : "LIVE ";
    const star = p.featured ? "★" : " ";
    console.log(`  [${status}] ${star} ${p.date}  ${p.category.padEnd(11)}  ${p.slug} — ${p.title}`);
  }
  console.log("");
}

function findPostFileBySlug(slug) {
  ensureDirs();
  const files = fs.readdirSync(POSTS_DIR).filter((f) => /\.(md|mdx)$/i.test(f));
  for (const file of files) {
    const fullPath = path.join(POSTS_DIR, file);
    const { data } = matter(fs.readFileSync(fullPath, "utf8"));
    const currentSlug = data.slug || file.replace(/\.(md|mdx)$/i, "");
    if (currentSlug === slug || file === `${slug}.md` || file === `${slug}.mdx`) {
      return fullPath;
    }
  }
  return null;
}

function createPost(flags) {
  ensureDirs();
  const title = flags.title;
  if (!title || title === true) {
    console.error("Error: --title is required.");
    process.exit(1);
  }

  const slug = flags.slug && flags.slug !== true ? slugify(flags.slug) : slugify(title);
  const targetPath = path.join(POSTS_DIR, `${slug}.md`);

  if (fs.existsSync(targetPath) && !flags.overwrite) {
    console.error(`Error: Post already exists at ${targetPath}. Pass --overwrite or choose a different --slug.`);
    process.exit(1);
  }

  const category = VALID_CATEGORIES.includes(flags.category) ? flags.category : "development";
  const format = VALID_FORMATS.includes(flags.format) ? flags.format : "article";
  const language = VALID_LANGUAGES.includes(flags.language) ? flags.language : "en";
  const date = flags.date && flags.date !== true ? String(flags.date) : todayIso();
  const tags =
    typeof flags.tags === "string"
      ? flags.tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

  let coverImage = "";
  if (typeof flags.cover === "string" && flags.cover.trim()) {
    const srcCover = path.resolve(flags.cover.trim());
    if (fs.existsSync(srcCover)) {
      const ext = path.extname(srcCover).toLowerCase() || ".png";
      const fileName = `${slug}${ext}`;
      fs.copyFileSync(srcCover, path.join(IMAGES_DIR, fileName));
      coverImage = `/images/posts/${fileName}`;
    } else if (flags.cover.trim().startsWith("/") || flags.cover.trim().startsWith("http")) {
      coverImage = flags.cover.trim();
    }
  }

  let body = "";
  if (typeof flags["body-file"] === "string" && fs.existsSync(flags["body-file"])) {
    body = fs.readFileSync(flags["body-file"], "utf8");
  } else if (typeof flags.body === "string") {
    body = flags.body;
  } else {
    body = `Write your post content here.\n\n## Key Idea\n\nExplain your thought, build, or perspective clearly.\n`;
  }

  const frontmatter = {
    title: String(title).trim(),
    slug,
    date,
    category,
    format,
    language,
    excerpt:
      typeof flags.excerpt === "string" && flags.excerpt.trim()
        ? flags.excerpt.trim()
        : `${String(title).trim()} — notes from Gyaneshor Singh.`,
    ...(coverImage ? { coverImage } : {}),
    ...(typeof flags.video === "string" && flags.video.trim() ? { videoUrl: flags.video.trim() } : {}),
    tags,
    featured: Boolean(flags.featured),
    draft: Boolean(flags.draft),
    author: "Gyaneshor Singh",
  };

  const output = matter.stringify(body.trimStart() + "\n", frontmatter);
  fs.writeFileSync(targetPath, output, "utf8");
  console.log(`Created ${frontmatter.draft ? "draft" : "published"} post: content/posts/${slug}.md`);
  console.log(`URL: /blog/${slug}`);
}

function updatePost(slug, flags) {
  if (!slug) {
    console.error("Error: slug is required.");
    process.exit(1);
  }
  const filePath = findPostFileBySlug(slug);
  if (!filePath) {
    console.error(`Error: Post "${slug}" not found.`);
    process.exit(1);
  }
  const parsed = matter(fs.readFileSync(filePath, "utf8"));
  if (typeof flags.title === "string" && flags.title.trim()) parsed.data.title = flags.title.trim();
  if (typeof flags.category === "string" && VALID_CATEGORIES.includes(flags.category)) parsed.data.category = flags.category;
  if (typeof flags.format === "string" && VALID_FORMATS.includes(flags.format)) parsed.data.format = flags.format;
  if (typeof flags.language === "string" && VALID_LANGUAGES.includes(flags.language)) parsed.data.language = flags.language;
  if (typeof flags.excerpt === "string") parsed.data.excerpt = flags.excerpt.trim();
  if (typeof flags.video === "string") parsed.data.videoUrl = flags.video.trim();
  if (typeof flags.tags === "string") {
    parsed.data.tags = flags.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
  }
  if (flags.featured) parsed.data.featured = true;
  if (flags["no-featured"]) parsed.data.featured = false;
  if (flags.draft) parsed.data.draft = true;
  if (flags.published) parsed.data.draft = false;

  let content = parsed.content;
  if (typeof flags["body-file"] === "string" && fs.existsSync(flags["body-file"])) {
    content = fs.readFileSync(flags["body-file"], "utf8");
  } else if (typeof flags.body === "string") {
    content = flags.body;
  }

  parsed.data.updatedAt = todayIso();
  fs.writeFileSync(filePath, matter.stringify(content.trimStart() + "\n", parsed.data), "utf8");
  console.log(`Updated: ${path.basename(filePath)}`);
}

function setDraftStatus(slug, draft) {
  if (!slug) {
    console.error("Error: slug is required.");
    process.exit(1);
  }
  const filePath = findPostFileBySlug(slug);
  if (!filePath) {
    console.error(`Error: Post "${slug}" not found.`);
    process.exit(1);
  }
  const parsed = matter(fs.readFileSync(filePath, "utf8"));
  parsed.data.draft = draft;
  parsed.data.updatedAt = todayIso();
  fs.writeFileSync(filePath, matter.stringify(parsed.content, parsed.data), "utf8");
  console.log(`${draft ? "Unpublished (saved as draft)" : "Published"}: ${path.basename(filePath)}`);
}

function deletePost(slug) {
  if (!slug) {
    console.error("Error: slug is required.");
    process.exit(1);
  }
  const filePath = findPostFileBySlug(slug);
  if (!filePath) {
    console.error(`Error: Post "${slug}" not found.`);
    process.exit(1);
  }
  fs.unlinkSync(filePath);
  console.log(`Deleted: ${path.basename(filePath)}`);
}

function validatePosts() {
  ensureDirs();
  const files = fs.readdirSync(POSTS_DIR).filter((f) => /\.(md|mdx)$/i.test(f) && !f.startsWith("_"));
  const seenSlugs = new Set();
  const errors = [];

  for (const file of files) {
    const fullPath = path.join(POSTS_DIR, file);
    const { data, content } = matter(fs.readFileSync(fullPath, "utf8"));
    const slug = data.slug || file.replace(/\.(md|mdx)$/i, "");

    if (!data.title || String(data.title).trim().length < 2) {
      errors.push(`${file}: missing or empty title`);
    }
    if (!data.date) {
      errors.push(`${file}: missing date`);
    }
    if (!VALID_CATEGORIES.includes(String(data.category || ""))) {
      errors.push(`${file}: invalid category "${data.category}" (expected: ${VALID_CATEGORIES.join(", ")})`);
    }
    if (!VALID_FORMATS.includes(String(data.format || "article"))) {
      errors.push(`${file}: invalid format "${data.format}" (expected: ${VALID_FORMATS.join(", ")})`);
    }
    if (!VALID_LANGUAGES.includes(String(data.language || "en"))) {
      errors.push(`${file}: invalid language "${data.language}" (expected: ${VALID_LANGUAGES.join(", ")})`);
    }
    if (seenSlugs.has(slug)) {
      errors.push(`${file}: duplicate slug "${slug}"`);
    }
    seenSlugs.add(slug);

    if (typeof data.coverImage === "string" && data.coverImage.startsWith("/")) {
      const localImg = path.join(ROOT, "public", data.coverImage.replace(/^\//, ""));
      if (!fs.existsSync(localImg)) {
        errors.push(`${file}: coverImage "${data.coverImage}" does not exist in public/`);
      }
    }
    if (!content.trim()) {
      errors.push(`${file}: empty post body`);
    }
  }

  if (errors.length > 0) {
    console.error("Blog validation failed:");
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`Validated ${files.length} post(s) cleanly.`);
}

const { positionals, flags } = parseArgs(process.argv.slice(2));
const command = positionals[0] || "list";

switch (command) {
  case "list":
    listPosts(flags);
    break;
  case "new":
    createPost(flags);
    break;
  case "update":
    updatePost(positionals[1], flags);
    break;
  case "publish":
    setDraftStatus(positionals[1], false);
    break;
  case "unpublish":
    setDraftStatus(positionals[1], true);
    break;
  case "delete":
    deletePost(positionals[1]);
    break;
  case "validate":
    validatePosts();
    break;
  default:
    console.log(`Unknown command "${command}". Available: list, new, publish, unpublish, delete, validate`);
    process.exit(1);
}
