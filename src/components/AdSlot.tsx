"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdVariant = "banner" | "in-article" | "sidebar" | "vertical";

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "";
const SHOW_PLACEHOLDERS = process.env.NEXT_PUBLIC_HIDE_AD_PLACEHOLDERS !== "true";

const VARIANT_META: Record<
  AdVariant,
  { label: string; sizeHint: string; containerClass: string; adFormat: string }
> = {
  banner: {
    label: "Top Banner Ad Space",
    sizeHint: "Responsive leaderboard · 728×90 / 970×90",
    containerClass: "min-h-[96px] sm:min-h-[112px]",
    adFormat: "horizontal",
  },
  "in-article": {
    label: "In-Article Ad Space",
    sizeHint: "Responsive display / native · Auto height",
    containerClass: "min-h-[140px] sm:min-h-[168px]",
    adFormat: "fluid",
  },
  sidebar: {
    label: "Sidebar Ad Space",
    sizeHint: "Medium rectangle · 300×250",
    containerClass: "min-h-[250px]",
    adFormat: "rectangle",
  },
  vertical: {
    label: "Side Rail Ad",
    sizeHint: "Vertical · 160×600",
    containerClass: "min-h-[420px]",
    adFormat: "vertical",
  },
};

export function AdSlot({
  slotId,
  variant = "banner",
  className = "",
}: {
  /** Google AdSense data-ad-slot ID once approved (e.g. "1234567890") */
  slotId?: string;
  variant?: AdVariant;
  className?: string;
}) {
  const meta = VARIANT_META[variant];
  const isLive = Boolean(ADSENSE_CLIENT && slotId);

  useEffect(() => {
    if (!isLive) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded or blocked
    }
  }, [isLive]);

  if (!isLive && !SHOW_PLACEHOLDERS) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full overflow-hidden rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/60 p-3 text-center ${className}`}
    >
      <p className="mb-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-muted)]">
        Advertisement
      </p>

      {isLive ? (
        <ins
          className={`adsbygoogle block w-full ${meta.containerClass}`}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slotId}
          data-ad-format={meta.adFormat}
          data-full-width-responsive="true"
        />
      ) : (
        <div
          className={`flex w-full flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-5 ${meta.containerClass}`}
        >
          <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--ink-soft)]">
            {meta.label}
          </p>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[var(--ink-muted)]">
            {meta.sizeHint}
          </p>
        </div>
      )}
    </aside>
  );
}
