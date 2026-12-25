import type { MetadataRoute } from "next";
import { getAllPostsMeta } from "@/lib/posts";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPostsMeta({ includeDrafts: false });

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE.url}/`, lastModified: new Date() },
    { url: `${SITE.url}/blog/`, lastModified: new Date() },
    { url: `${SITE.url}/projects/`, lastModified: new Date() },
    { url: `${SITE.url}/about/`, lastModified: new Date() },
    { url: `${SITE.url}/privacy/`, lastModified: new Date() },
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE.url}/blog/${post.slug}/`,
    lastModified: new Date(`${post.updatedAt || post.date}T00:00:00Z`),
  }));

  return [...staticRoutes, ...postRoutes];
}
