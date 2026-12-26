import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { HomeFeed } from "@/components/HomeFeed";
import { getAllPostsMeta } from "@/lib/posts";
import { PROJECTS, SITE, SKILLS } from "@/lib/site";

export default function HomePage() {
  const posts = getAllPostsMeta();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Simple, Clean Landing Hero */}
      <section className="flex flex-col-reverse items-start justify-between gap-8 border-b border-[var(--border)] pb-12 sm:flex-row sm:items-center">
        <div className="max-w-xl">
          <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--vermilion)]">
            Developer &amp; Content Creator · Nepal
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
            Hey, I&apos;m {SITE.name}.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-soft)] sm:text-lg">
            MERN &amp; Next.js developer creating content around{" "}
            <strong className="text-[var(--cobalt)]">development</strong> and{" "}
            <strong className="text-[var(--vermilion)]">youth voice</strong>—published right here as permanent blog
            posts.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#posts"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90"
            >
              Read Posts
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex h-11 items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]"
            >
              Contact Me
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-[var(--ink-muted)]">
            {SITE.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 transition hover:text-[var(--ink)]"
              >
                {s.label}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>

        <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-[var(--surface)] shadow-md ring-2 ring-[var(--border-strong)] sm:h-40 sm:w-40">
          <img
            src={SITE.avatar}
            alt={SITE.name}
            className="h-full w-full object-cover object-top"
          />
        </div>
      </section>

      {/* Main Focus: Blog Posts */}
      <section id="posts" className="scroll-mt-20 border-b border-[var(--border)] py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              Blog Posts
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Development guides, project notes, and youth voice essays.
            </p>
          </div>
          <Link
            href="/blog/"
            className="shrink-0 text-sm font-semibold text-[var(--cobalt)] hover:underline"
          >
            All posts →
          </Link>
        </div>

        <HomeFeed posts={posts} />
      </section>

      {/* Compact Projects */}
      <section id="projects" className="scroll-mt-20 border-b border-[var(--border)] py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--ink)]">
            Projects
          </h2>
          <Link href="/projects/" className="text-sm font-semibold text-[var(--cobalt)] hover:underline">
            View all →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.slice(0, 3).map((project) => (
            <a
              key={project.id}
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--cobalt)]/50 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)] group-hover:text-[var(--cobalt)]">
                  {project.title}
                </h3>
                <Globe className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              </div>
              <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">{project.tagline}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink-soft)] line-clamp-2">
                {project.description}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Compact Skills */}
      <section className="border-b border-[var(--border)] py-12">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
          Skills
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SKILLS.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-soft)]"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* Simple Contact Section */}
      <section id="contact" className="scroll-mt-20 pt-14">
        <div className="max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
            Contact Me
          </h2>
          <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
            Have a project or idea? Send a message, email{" "}
            <a href={`mailto:${SITE.email}`} className="font-semibold text-[var(--cobalt)] hover:underline">
              {SITE.email}
            </a>
            , or reach out on{" "}
            <a
              href={SITE.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--emerald)] hover:underline"
            >
              WhatsApp ({SITE.phone})
            </a>
            .
          </p>
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
