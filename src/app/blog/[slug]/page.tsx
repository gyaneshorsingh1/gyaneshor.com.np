import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, PlayCircle } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { CodeCopyEnhancer, ShareBar } from "@/components/ArticleEnhancer";
import { CategoryBadge, FormatBadge, LanguageBadge } from "@/components/CategoryBadge";
import { PostCard } from "@/components/PostCard";
import { ReadingProgress } from "@/components/ReadingProgress";
import { getVideoEmbedInfo } from "@/lib/markdown";
import {
  formatPostDate,
  getAllPostSlugs,
  getAllPostsMeta,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/posts";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = getAllPostSlugs();
  if (slugs.length === 0) {
    return [{ slug: "_empty" }];
  }
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `${SITE.url}/blog/${post.slug}/`,
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
      images: post.coverImage ? [{ url: post.coverImage }] : [{ url: SITE.ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage || SITE.ogImage],
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "_empty") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--ink)]">
          No posts published yet
        </h1>
        <p className="mt-3 text-sm text-[var(--ink-soft)]">
          Once you publish your first blog post, it will appear at its own URL here.
        </p>
        <Link
          href="/blog/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>
      </div>
    );
  }
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const allPosts = getAllPostsMeta();
  const currentIndex = allPosts.findIndex((p) => p.slug === post.slug);
  const newerPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const olderPost = currentIndex >= 0 && currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;
  const related = getRelatedPosts(post, 3);
  const videoEmbed = getVideoEmbedInfo(post.videoUrl);
  const canonicalUrl = `${SITE.url}/blog/${post.slug}/`;

  return (
    <div>
      <ReadingProgress />
      <CodeCopyEnhancer containerId="article-content" />

      <article className="mx-auto max-w-[1440px] px-6 py-8 sm:px-10 sm:py-12 lg:px-14 xl:px-16">
        {/* Back link */}
        <div className="mb-6">
          <Link
            href="/blog/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all posts
          </Link>
        </div>

        {/* Full-Height 3-Column Editorial Grid: Left & Right Ad Rails start beside the Header & Cover Image */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_316px] lg:gap-12 xl:grid-cols-[200px_minmax(0,1fr)_316px] xl:gap-12">
          {/* Left Rail (starts right beside title & cover image, sticky while scrolling) */}
          <aside className="hidden xl:block">
            <div className="sticky top-24 space-y-6">
              <AdSlot
                variant="vertical"
                slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_LEFT_RAIL}
              />

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <p className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Quick Info
                </p>
                <dl className="mt-3 space-y-3 text-xs">
                  <div>
                    <dt className="text-[var(--ink-muted)]">Published</dt>
                    <dd className="mt-0.5 font-[family-name:var(--font-mono)] font-medium text-[var(--ink)]">
                      {formatPostDate(post.date)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Read Time</dt>
                    <dd className="mt-0.5 font-medium text-[var(--ink)]">{post.readingTimeText}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--ink-muted)]">Author</dt>
                    <dd className="mt-0.5 font-medium text-[var(--ink)]">{post.author}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </aside>

          {/* Center Column: Header, Cover Image, Video, Top Ad, Body, Bottom Ad, Tags, Share, Prev/Next */}
          <div className="mx-auto w-full min-w-0 max-w-[780px]">
            <header>
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={post.category} />
                <FormatBadge format={post.format} />
                <LanguageBadge language={post.language} />
                {post.draft && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-amber-600 dark:text-amber-400">
                    Draft Preview
                  </span>
                )}
              </div>

              <h1 className="mt-5 font-[family-name:var(--font-display)] text-3xl font-bold leading-[1.15] tracking-[-0.025em] text-[var(--ink)] sm:text-4xl lg:text-5xl">
                {post.title}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-[var(--ink-soft)] sm:text-lg">
                {post.excerpt}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-[var(--border)] py-4 text-xs text-[var(--ink-muted)]">
                <div className="flex items-center gap-2.5">
                  <img
                    src={SITE.avatar}
                    alt={post.author}
                    className="h-8 w-8 rounded-full border border-[var(--border-strong)] object-cover object-top"
                  />
                  <span className="font-semibold text-[var(--ink)]">{post.author}</span>
                </div>
                <span className="hidden sm:inline">·</span>
                <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)]">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatPostDate(post.date)}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)]">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readingTimeText}
                </span>
              </div>
            </header>

            {/* Cover Image */}
            {post.coverImage && (
              <div className="mt-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="max-h-[480px] w-full object-cover"
                />
              </div>
            )}

            {/* Video Embed */}
            {videoEmbed && videoEmbed.type === "youtube" && (
              <div className="mt-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-black shadow-sm">
                <div className="aspect-video w-full">
                  <iframe
                    src={videoEmbed.embedUrl}
                    title={post.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {videoEmbed && videoEmbed.type === "external" && (
              <div className="mt-8">
                <a
                  href={videoEmbed.embedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--vermilion)]/30 bg-[var(--vermilion-soft)] px-5 py-3 text-sm font-semibold text-[var(--vermilion)] transition hover:border-[var(--vermilion)]"
                >
                  <PlayCircle className="h-5 w-5" />
                  Watch accompanying video / reel
                </a>
              </div>
            )}

            {/* Top Banner Ad Space */}
            <AdSlot
              variant="banner"
              slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP}
              className="my-10"
            />

            <div
              id="article-content"
              className="prose-editorial"
              dangerouslySetInnerHTML={{ __html: post.html }}
            />

            {/* End-of-Article Ad Space */}
            <AdSlot
              variant="in-article"
              slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
              className="my-14"
            />

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-6">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog/?tag=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-soft)] transition hover:border-[var(--cobalt)] hover:text-[var(--cobalt)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Share */}
            <div className="mt-6">
              <ShareBar title={post.title} url={canonicalUrl} />
            </div>

            {/* Prev / Next */}
            {(newerPost || olderPost) && (
              <nav className="mt-12 grid gap-4 border-t border-[var(--border)] pt-8 sm:grid-cols-2">
                {olderPost ? (
                  <Link
                    href={`/blog/${olderPost.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--ink)]"
                  >
                    <span className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous Post
                    </span>
                    <p className="mt-2 font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)] group-hover:text-[var(--cobalt)]">
                      {olderPost.title}
                    </p>
                  </Link>
                ) : (
                  <div />
                )}

                {newerPost && (
                  <Link
                    href={`/blog/${newerPost.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-right transition hover:border-[var(--ink)]"
                  >
                    <span className="inline-flex items-center justify-end gap-1 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      Next Post
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <p className="mt-2 font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)] group-hover:text-[var(--cobalt)]">
                      {newerPost.title}
                    </p>
                  </Link>
                )}
              </nav>
            )}
          </div>

          {/* Right Rail (starts right beside title & cover image with Top Right Ad + TOC + Author) */}
          <aside className="min-w-0">
            <div className="sticky top-24 space-y-6">
              {/* Top-Right Ad Slot directly beside header & cover image */}
              <AdSlot
                variant="sidebar"
                slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR}
              />

              {post.toc.length >= 2 && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                  <p className="font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    On This Page
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm leading-snug">
                    {post.toc.map((item) => (
                      <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
                        <a
                          href={`#${item.id}`}
                          className="text-[var(--ink-soft)] transition hover:text-[var(--cobalt)]"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="flex items-center gap-3">
                  <img
                    src={SITE.avatar}
                    alt={SITE.name}
                    className="h-12 w-12 rounded-full border border-[var(--border-strong)] object-cover object-top"
                  />
                  <div>
                    <p className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)]">
                      {SITE.name}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">Developer &amp; Creator</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--ink-soft)]">
                  I write about full-stack engineering, shipping projects, and youth perspectives from Nepal.
                </p>
                <div className="mt-4 flex gap-2">
                  <Link
                    href="/#contact"
                    className="rounded-full bg-[var(--ink)] px-4 py-1.5 text-xs font-semibold text-[var(--bg)]"
                  >
                    Connect
                  </Link>
                  <Link
                    href="/blog/"
                    className="rounded-full border border-[var(--border-strong)] px-4 py-1.5 text-xs font-semibold text-[var(--ink)]"
                  >
                    All posts
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[var(--border)] pt-12">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
              Keep Reading
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <PostCard key={item.slug} post={item} />
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
