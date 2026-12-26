import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle, Phone, Rss } from "lucide-react";
import { CATEGORIES, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={SITE.avatar}
                alt={SITE.name}
                className="h-11 w-11 rounded-full border border-[var(--border-strong)] object-cover object-top"
              />
              <div>
                <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
                  {SITE.name}
                </p>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  www.gyaneshor.com.np
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--ink-soft)]">
              Full-stack MERN &amp; Next.js developer and content creator. Writing about software engineering,
              builds in progress, and honest youth perspectives from Nepal.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {SITE.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink-soft)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  {social.label}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Navigate
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-[var(--ink-soft)] transition hover:text-[var(--ink)]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/blog/" className="text-[var(--ink-soft)] transition hover:text-[var(--ink)]">
                  All Posts
                </Link>
              </li>
              <li>
                <Link href="/projects/" className="text-[var(--ink-soft)] transition hover:text-[var(--ink)]">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/about/" className="text-[var(--ink-soft)] transition hover:text-[var(--ink)]">
                  About
                </Link>
              </li>
              <li>
                <Link href="/privacy/" className="text-[var(--ink-soft)] transition hover:text-[var(--ink)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/feed.xml"
                  className="inline-flex items-center gap-1.5 text-[var(--ink-soft)] transition hover:text-[var(--vermilion)]"
                >
                  <Rss className="h-3.5 w-3.5" />
                  RSS Feed
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Tracks
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {(Object.keys(CATEGORIES) as Array<keyof typeof CATEGORIES>).map((key) => (
                <li key={key}>
                  <Link
                    href={`/blog/?category=${key}`}
                    className="text-[var(--ink-soft)] transition hover:text-[var(--ink)]"
                  >
                    {CATEGORIES[key].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[var(--ink-soft)]">
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex items-center gap-2 transition hover:text-[var(--cobalt)]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                  <span className="break-all">{SITE.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${SITE.phone.replace(/[^+\d]/g, "")}`}
                  className="inline-flex items-center gap-2 transition hover:text-[var(--cobalt)]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                  {SITE.phone}
                </a>
              </li>
              <li>
                <a
                  href={SITE.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-[var(--emerald)]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                  WhatsApp: {SITE.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE.name}. Built with Next.js &amp; Markdown.</p>
          <p className="font-[family-name:var(--font-mono)]">Published directly from the editor · Nepal</p>
        </div>
      </div>
    </footer>
  );
}
