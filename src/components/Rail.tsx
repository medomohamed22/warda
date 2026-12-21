"use client";

import { Children, useEffect, useRef, useState } from "react";

// A sideways list: swipe on phones, arrows on wider screens, and a thin line underneath that shows how far along you are.
export default function Rail({ children, label, prev, next, itemClass = "w-[44vw] sm:w-[31%] lg:w-[23.5%]" }: { children: React.ReactNode; label: string; prev: string; next: string; itemClass?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [pos, setPos] = useState({ at: 0, size: 1 });

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const next = { at: max > 0 ? Math.abs(el.scrollLeft) / max : 0, size: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1 };
    setPos((p) => (Math.abs(p.at - next.at) < 0.001 && Math.abs(p.size - next.size) < 0.001 ? p : next));
  };
  // measure once laid out and whenever the width changes, so the line is right before any scrolling
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      const next = { at: max > 0 ? Math.abs(el.scrollLeft) / max : 0, size: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1 };
      setPos((p) => (Math.abs(p.at - next.at) < 0.001 && Math.abs(p.size - next.size) < 0.001 ? p : next));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * el.clientWidth * 0.9 * (rtl ? -1 : 1), behavior: "smooth" });
  };

  const size = Math.min(1, Math.max(0.15, pos.size));
  return (
    <div className="relative">
      <ul
        ref={ref}
        onScroll={onScroll}
        aria-label={label}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 sm:mx-0 sm:gap-5 sm:scroll-px-0 sm:px-0"
      >
        {Children.map(children, (c) => (
          <li className={`shrink-0 snap-start ${itemClass}`}>{c}</li>
        ))}
      </ul>
      <div className="mt-5 flex items-center gap-4">
        <div className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <span className="absolute inset-y-0 start-0 rounded-full bg-ink transition-[inset-inline-start] duration-200" style={{ width: `${size * 100}%`, insetInlineStart: `${pos.at * (1 - size) * 100}%` }} />
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => move(-1)} aria-label={prev} className="grid size-9 place-items-center rounded-full border border-line hover:border-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:rotate-180"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button type="button" onClick={() => move(1)} aria-label={next} className="grid size-9 place-items-center rounded-full border border-line hover:border-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rtl:rotate-180"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
