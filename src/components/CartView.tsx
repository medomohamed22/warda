"use client";

import Image from "next/image";
import Link from "next/link";
import { cart, useCart } from "@/lib/cart";
import { img, isPhoto } from "@/lib/format";
import { money, num, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export default function CartView({ lang }: { lang: Lang }) {
  const t = getDict(lang).cart;
  const { items, subtotal } = useCart();

  if (!items.length)
    return (
      <div className="py-12 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-blush text-primary">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 8h14l-1.2 12H6.2z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
        </div>
        <p className="mt-5 text-lg font-bold">{t.empty}</p>
        <p className="mt-1 text-mute">{t.emptyHint}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/${lang}/shop`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-bold text-white">{t.cta}</Link>
          <Link href={`/${lang}/build`} className="inline-flex min-h-12 items-center rounded-full border border-line px-6 font-semibold">{t.build}</Link>
        </div>
      </div>
    );

  return (
    <div className="grid items-start gap-8 pb-28 md:grid-cols-[minmax(0,1fr)_340px] md:pb-0">
      <ul className="divide-y divide-line border-y border-line">
        {items.map((it) => (
          <li key={it.key} className="flex gap-4 py-5">
            <span className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-2xl bg-tile sm:w-28">
              <Image src={img(it.image)} alt="" fill sizes="112px" className={isPhoto(it.image) ? "object-cover" : "object-contain p-1.5"} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <b className="font-bold">{lang === "ar" ? it.name_ar : it.name_en}</b>
                <b className="shrink-0">{money(lang, it.unit * it.qty)}</b>
              </div>
              <ul className="mt-1 space-y-0.5 text-[13px] leading-5 text-mute">
                {(lang === "ar" ? it.lines_ar : it.lines_en).map((l) => (
                  <li key={l} className="break-words">{l}</li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center rounded-full border border-line" aria-label={t.qty}>
                  <button type="button" onClick={() => cart.setQty(it.key, it.qty - 1)} disabled={it.qty <= 1} aria-label="−" className="grid size-10 place-items-center text-lg disabled:opacity-30">−</button>
                  <output className="min-w-6 text-center font-semibold">{num(lang, it.qty)}</output>
                  <button type="button" onClick={() => cart.setQty(it.key, it.qty + 1)} disabled={it.qty >= 10} aria-label="+" className="grid size-10 place-items-center text-lg disabled:opacity-30">+</button>
                </div>
                <button type="button" onClick={() => cart.remove(it.key)} className="min-h-10 px-2 text-sm font-semibold text-primary">{t.remove}</button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="rounded-3xl bg-tile p-5 md:sticky md:top-28">
        <div className="flex items-center justify-between">
          <span className="text-mute">{t.subtotal}</span>
          <b className="text-xl">{money(lang, subtotal)}</b>
        </div>
        <p className="mt-1 text-[13px] text-mute">{t.deliveryNote}</p>
        <Link href={`/${lang}/checkout`} className="mt-4 hidden min-h-12 w-full items-center justify-center rounded-full bg-primary font-bold text-white hover:bg-primary-hover md:flex">
          {t.checkout}
        </Link>
        <p className="mt-2 hidden text-center text-[13px] text-mute md:block">{t.noAccount}</p>
      </aside>

      <div className="fixed inset-x-0 bottom-14 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Link href={`/${lang}/checkout`} className="flex min-h-12 w-full items-center justify-between rounded-full bg-primary px-5 font-bold text-white">
          <span>{t.checkout}</span>
          <span>{money(lang, subtotal)}</span>
        </Link>
      </div>
    </div>
  );
}
