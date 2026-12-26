import { getAllPostsMeta } from "@/lib/posts";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toSafeRfc822(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (!Number.isNaN(parsed.getTime())) return parsed.toUTCString();
  const fallback = new Date(dateStr);
  if (!Number.isNaN(fallback.getTime())) return fallback.toUTCString();
  return new Date().toUTCString();
}

function getMimeType(imageUrl: string): string {
  const lower = imageUrl.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
}

export async function GET() {
  const posts = getAllPostsMeta({ includeDrafts: false });
  const latestDate = posts.length > 0 ? toSafeRfc822(posts[0].updatedAt || posts[0].date) : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const link = `${SITE.url}/blog/${post.slug}`;
      const pubDate = toSafeRfc822(post.date);
      const imageUrl = post.coverImage
        ? post.coverImage.startsWith("http")
          ? post.coverImage
          : `${SITE.url}${post.coverImage}`
        : null;
      const enclosure = imageUrl
        ? `\n      <enclosure url="${escapeXml(imageUrl)}" type="${getMimeType(imageUrl)}" length="0" />`
        : "";

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(`${SITE.email} (${post.author})`)}</author>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.excerpt)}</description>${enclosure}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/feed.xsl"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.title)}</title>
    <link>${escapeXml(SITE.url)}</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>en-us</language>
    <lastBuildDate>${latestDate}</lastBuildDate>
    <atom:link href="${escapeXml(SITE.url)}/feed.xml" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
