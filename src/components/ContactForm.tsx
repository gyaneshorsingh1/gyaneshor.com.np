"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { SITE } from "@/lib/site";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("submitting");
    setFeedback("");

    try {
      const formData = new FormData(form);
      const res = await fetch(SITE.contactEndpoint, {
        method: "POST",
        body: formData,
      });
      const text = await res.text();
      setStatus("success");
      setFeedback(text?.trim() || "Message received! I will get back to you soon.");
      form.reset();
    } catch {
      setStatus("error");
      setFeedback(`Something went wrong sending the form. You can email me directly at ${SITE.email}.`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fname" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            First Name
          </label>
          <input
            id="fname"
            name="fname"
            type="text"
            required
            placeholder="First name"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--cobalt)]"
          />
        </div>
        <div>
          <label htmlFor="lname" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Last Name
          </label>
          <input
            id="lname"
            name="lname"
            type="text"
            required
            placeholder="Last name"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--cobalt)]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="number" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Phone Number
          </label>
          <input
            id="number"
            name="number"
            type="tel"
            required
            placeholder="+977 98..."
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--cobalt)]"
          />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--cobalt)]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          placeholder="Tell me about a project, collaboration, content idea, or question..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--cobalt)]"
        />
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
            status === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
          }`}
        >
          {status === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{feedback}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-7 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            Send Message
            <Send className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
