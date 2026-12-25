import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";
import type { TocItem } from "./types";

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/);
  const toc: TocItem[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .trim();

    toc.push({
      id: slugifyHeading(rawText),
      text: rawText,
      level,
    });
  }

  return toc;
}

export async function renderMarkdown(markdown: string): Promise<string> {
  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(rehypeHighlight, { detect: true, ignoreMissing: true })
    .use(rehypeStringify)
    .process(markdown);

  return String(result).replace(
    /<a\s+(?![^>]*\btarget=)([^>]*href=["']https?:\/\/[^"']+["'][^>]*)>/gi,
    '<a $1 target="_blank" rel="noopener noreferrer">'
  );
}

export function getVideoEmbedInfo(url?: string): { type: "youtube" | "external"; embedUrl: string } | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0];
      if (id) {
        return { type: "youtube", embedUrl: `https://www.youtube-nocookie.com/embed/${id}` };
      }
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v) {
        return { type: "youtube", embedUrl: `https://www.youtube-nocookie.com/embed/${v}` };
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/shorts/")[1]?.split("/")[0];
        if (id) {
          return { type: "youtube", embedUrl: `https://www.youtube-nocookie.com/embed/${id}` };
        }
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return { type: "youtube", embedUrl: trimmed };
      }
    }

    return { type: "external", embedUrl: trimmed };
  } catch {
    return null;
  }
}
