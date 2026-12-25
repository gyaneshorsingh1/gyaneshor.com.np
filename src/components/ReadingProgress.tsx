"use client";

import { useEffect, useRef } from "react";

export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let current = 0;
    let target = 0;
    let rafId = 0;

    function computeTarget() {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        target = 1;
      } else {
        target = Math.min(1, Math.max(0, scrollTop / max));
      }
    }

    function tick() {
      const diff = target - current;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        bar!.style.transform = `scaleX(${current})`;
        rafId = 0;
        return;
      }
      current += diff * 0.16;
      bar!.style.transform = `scaleX(${current})`;
      rafId = window.requestAnimationFrame(tick);
    }

    function schedule() {
      computeTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    computeTarget();
    current = target;
    bar.style.transform = `scaleX(${current})`;

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3.5px] bg-[var(--border)]/40">
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[var(--cobalt)] via-[#6366f1] to-[var(--vermilion)] will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
