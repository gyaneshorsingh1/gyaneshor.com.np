import { BookOpen, Code2, Megaphone, PenLine, PlayCircle, Sparkles } from "lucide-react";
import { CATEGORIES, FORMAT_LABELS, LANGUAGE_LABELS } from "@/lib/site";
import type { PostCategory, PostFormat, PostLanguage } from "@/lib/types";

const TONE_CLASSES = {
  cobalt: "bg-[var(--cobalt-soft)] text-[var(--cobalt)] border-[var(--cobalt)]/20",
  vermilion: "bg-[var(--vermilion-soft)] text-[var(--vermilion)] border-[var(--vermilion)]/20",
  emerald: "bg-[var(--emerald-soft)] text-[var(--emerald)] border-[var(--emerald)]/20",
  amber: "bg-[var(--amber-soft)] text-[var(--amber)] border-[var(--amber)]/20",
} as const;

export function CategoryBadge({ category }: { category: PostCategory }) {
  const info = CATEGORIES[category];
  const Icon =
    category === "development"
      ? Code2
      : category === "youth-voice"
        ? Megaphone
        : category === "tutorials"
          ? Sparkles
          : PenLine;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${TONE_CLASSES[info.tone]}`}
    >
      <Icon className="h-3 w-3" />
      {info.label}
    </span>
  );
}

export function FormatBadge({ format }: { format: PostFormat }) {
  const isVideo = format === "video" || format === "reel";
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-soft)]">
      {isVideo ? <PlayCircle className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
      {FORMAT_LABELS[format]}
    </span>
  );
}

export function LanguageBadge({ language }: { language: PostLanguage }) {
  if (language === "en") return null;
  return (
    <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-soft)]">
      {LANGUAGE_LABELS[language]}
    </span>
  );
}
