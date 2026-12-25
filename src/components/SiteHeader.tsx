"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Rss, X } from "lucide-react";
import { useState } from "react";
import { SITE } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/blog/", label: "Blog" },
  { href: "/projects/", label: "Projects" },
  { href: "/about/", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname.startsWith(href.replace(/\/$/, ""));
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <span className="relative h-9 w-9 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--surface)] shadow-xs transition group-hover:scale-105">
            <img
              src={SITE.avatar}
              alt={SITE.name}
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--ink)]">
              {SITE.name}
            </span>
            <span className="mt-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Dev · Youth Voice
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                isActive(link.href)
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "text-[var(--ink-soft)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/feed.xml"
            title="RSS Feed"
            aria-label="RSS Feed"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-soft)] transition hover:border-[var(--border-strong)] hover:text-[var(--vermilion)] sm:inline-flex"
          >
            <Rss className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] md:hidden cursor-pointer"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  isActive(link.href)
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--ink-soft)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/feed.xml"
              onClick={() => setOpen(false)}
              className="mt-1 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--ink-soft)] hover:bg-[var(--surface-muted)]"
            >
              <Rss className="h-4 w-4 text-[var(--vermilion)]" />
              RSS Feed
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
