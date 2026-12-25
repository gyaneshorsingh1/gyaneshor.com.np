import type { Metadata } from "next";
import { ArrowUpRight, Github, Globe } from "lucide-react";
import { PROJECTS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Full-stack web applications, interactive UIs, and utilities built by Gyaneshor Singh.",
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b border-[var(--border)] pb-8">
        <p className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.16em] text-[var(--cobalt)]">
          Portfolio · {PROJECTS.length} Shipped Builds
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
          Projects
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[var(--ink-soft)]">
          Web applications, e-commerce platforms, API dashboards, and micro-utilities built across the MERN stack
          and modern frontend tools.
        </p>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {PROJECTS.map((project) => (
          <article
            key={project.id}
            className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--border-strong)] hover:shadow-lg"
          >
            {project.image ? (
              <div className="overflow-hidden border-b border-[var(--border)] bg-[var(--surface-muted)]">
                <img
                  src={project.image}
                  alt={project.title}
                  className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </div>
            ) : (
              <div
                className={`flex aspect-[16/9] flex-col justify-between border-b border-[var(--border)] p-8 ${
                  project.accent === "vermilion"
                    ? "bg-gradient-to-br from-[#2a120d] to-[#d94826] text-white"
                    : "bg-gradient-to-br from-[#0f172a] to-[#1d4ed8] text-white"
                }`}
              >
                <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest opacity-80">
                  <span>{project.category}</span>
                  <span>{project.year}</span>
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold">{project.title}</h2>
                  <p className="mt-1 text-sm opacity-90">{project.tagline}</p>
                </div>
              </div>
            )}

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                  {project.category}
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--ink-muted)]">
                  {project.year}
                </span>
              </div>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--ink)]">
                {project.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-[var(--ink-muted)]">{project.tagline}</p>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[var(--ink-soft)]">{project.description}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[var(--ink-soft)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--border)] pt-5">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Live Demo
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    Source Code
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
