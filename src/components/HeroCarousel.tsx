"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { img } from "@/lib/format";
import type { Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

type Slide = { title: string; sub: string; cta: string; href: string; image: string; bg: string };

// Three full-width slides that advance every 6 seconds, stop as soon as someone touches them,
// and never move on their own for people who prefer reduced motion.
export default function HeroCarousel({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const slides: Slide[] = t.hero2;
  const labels = { slide: t.slide };
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = (i: number) => {
    const el = ref.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (!el || !child) return;
    el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => go((at + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [at, paused, slides.length]);

  const onScroll = () => {
    const el = ref.current;
    if (el) setAt(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };
  const nf = new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-EG");

  return (
    <section className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6" onPointerDown={() => setPaused(true)} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <div ref={ref} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[28px]" aria-roledescription="carousel">
        {slides.map((s, i) => (
          <div key={s.image} className="relative w-full shrink-0 snap-center" style={{ background: s.bg }} aria-roledescription="slide" aria-label={labels.slide(nf.format(i + 1))}>
            <div className="grid md:min-h-[440px] md:grid-cols-2 md:items-center">
              <div className="relative aspect-[5/4] md:order-2 md:aspect-auto md:h-full">
                <Image src={img(s.image)} alt="" fill priority={i === 0} fetchPriority={i === 0 ? "high" : undefined} sizes="(max-width: 768px) 100vw, 560px" className="object-contain p-[7%] drop-shadow-[0_22px_28px_rgba(42,30,34,.16)]" />
              </div>
              <div className="relative -mt-16 px-5 pb-12 pt-14 md:mt-0 md:px-12 md:py-14" style={{ background: `linear-gradient(to bottom, transparent, ${s.bg} 45%)` }}>
                {i === 0 ? <h1 className="text-[2rem] font-extrabold leading-tight sm:text-5xl">{s.title}</h1> : <h2 className="text-[2rem] font-extrabold leading-tight sm:text-5xl">{s.title}</h2>}
                <p className="mt-2 max-w-md text-[15px] leading-7 text-ink/75 sm:text-lg">{s.sub}</p>
                <Link href={`/${lang}${s.href.startsWith("#") ? s.href : s.href}`} className="mt-5 inline-flex min-h-12 items-center rounded-full bg-primary px-7 font-bold text-white hover:bg-primary-hover">
                  {s.cta}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="-mt-7 relative flex justify-center gap-1.5">
        {slides.map((s, i) => (
          <button key={s.image} type="button" onClick={() => { setPaused(true); go(i); }} aria-label={labels.slide(nf.format(i + 1))} aria-current={i === at} className="grid h-6 place-items-center px-0.5">
            <span className={`block h-1 rounded-full transition-all ${i === at ? "w-8 bg-ink" : "w-4 bg-ink/25"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
