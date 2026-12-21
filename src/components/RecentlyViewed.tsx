"use client";

import { useEffect, useSyncExternalStore } from "react";
import ProductCard from "@/components/ProductCard";
import Rail from "@/components/Rail";
import type { Product } from "@/lib/catalog";
import type { Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

const KEY = "warda-recent";
const subs = new Set<() => void>();
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

/** Remembers the current product, then shows the others this visitor looked at before (newest first). */
export default function RecentlyViewed({ lang, current, products }: { lang: Lang; current?: string; products: Product[] }) {
  const t = getDict(lang);
  const raw = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    read,
    () => "[]",
  );

  useEffect(() => {
    if (!current) return;
    try {
      const prev: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      localStorage.setItem(KEY, JSON.stringify([current, ...prev.filter((s) => s !== current)].slice(0, 10)));
    } catch {}
    // show the list as it was before this visit, so the current product never lists itself
  }, [current]);

  let slugs: string[] = [];
  try {
    slugs = JSON.parse(raw);
  } catch {}
  const list = slugs.filter((s) => s !== current).map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => !!p);
  if (!list.length) return null;
  return (
    <section className="mt-14">
      <h2 className="mb-5 text-xl font-bold sm:text-2xl">{t.recentTitle}</h2>
      <Rail label={t.recentTitle} prev={t.prev} next={t.next}>
        {list.map((p) => (
          <ProductCard key={p.slug} p={p} lang={lang} today={t.deliversToday} />
        ))}
      </Rail>
    </section>
  );
}
