import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, Megaphone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { SITE, SKILLS } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "About Gyaneshor Singh — MERN & Next.js developer and youth-voice content creator from Nepal.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="grid items-center gap-10 border-b border-[var(--border)] pb-12 md:grid-cols-12">
        <div className="md:col-span-4 flex justify-center md:justify-start">
          <div className="h-52 w-52 overflow-hidden rounded-full border-4 border-[var(--surface)] shadow-xl ring-2 ring-[var(--border-strong)]">
            <img
              src={SITE.avatar}
              alt={SITE.name}
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
        <div className="md:col-span-8">
          <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.16em] text-[var(--vermilion)]">
            About · {SITE.location}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {SITE.name}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--ink-soft)]">
            I&apos;m a <strong>MERN &amp; Next.js full-stack developer</strong> and <strong>content creator</strong>.
            I build dynamic, responsive web applications and use writing and video to explore software engineering
            and youth voice in Nepal.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)]"
            >
              Read My Posts
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/projects/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)]"
            >
              View Projects
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <Code2 className="h-6 w-6 text-[var(--cobalt)]" />
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
            As a Developer
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
            I work across MongoDB, Express.js, React.js, Next.js, and Node.js—focusing on clean UI/UX, reliable REST
            APIs, responsive layouts, and technical SEO so real businesses and communities can rely on what I ship.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <Megaphone className="h-6 w-6 text-[var(--vermilion)]" />
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
            As a Content Creator
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
            Social media moves fast, but good ideas deserve to last. I turn my development guides, video scripts,
            and youth-voice reflections into structured articles in both English and Nepali.
          </p>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
          Skills &amp; Technologies
        </h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {SKILLS.map((skill) => (
            <span
              key={skill}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--ink)]"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-8 sm:p-10">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
          Send a Message
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Have a project, collaboration idea, or topic you&apos;d like me to cover? Drop a message below.
        </p>
        <div className="mt-6">
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
