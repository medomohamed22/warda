"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import AddedSheet from "@/components/AddedSheet";
import { cart } from "@/lib/cart";
import type { Addon, CardDesign, Product, Size } from "@/lib/catalog";
import { img, isPhoto, sizePrice } from "@/lib/format";
import { money, num, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

type Props = { lang: Lang; product: Product; options: { sizes: Size[]; addons: Addon[]; cards: CardDesign[] } };

const picked = "border-primary ring-1 ring-primary";

function Section({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-6">
      <h2 className="mb-3 flex items-baseline justify-between text-base font-medium">
        {title}
        {aside && <small className="text-sm font-normal text-mute">{aside}</small>}
      </h2>
      {children}
    </section>
  );
}

export default function ProductBuy({ lang, product: p, options }: Props) {
  const t = getDict(lang);
  const gallery = [p.image, ...p.images];
  const name = tr(lang, p, "name");
  const [shot, setShot] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(options.sizes[0]?.slug ?? "std");
  const [card, setCard] = useState(options.cards[0]?.slug ?? "");
  const [msg, setMsg] = useState("");
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [addons, setAddons] = useState<string[]>([]);
  const [added, setAdded] = useState(false);

  const sz = options.sizes.find((s) => s.slug === size) ?? options.sizes[0];
  const cd = options.cards.find((c) => c.slug === card);
  const total =
    sizePrice(p.base_price, sz?.multiplier ?? 1) + (cd?.price ?? 0) + options.addons.filter((a) => addons.includes(a.slug)).reduce((s, a) => s + a.price, 0);

  const addToCart = () => {
    const chosen = options.addons.filter((a) => addons.includes(a.slug));
    const lines = (l: Lang) => {
      const d = getDict(l).product;
      return [
        `${d.size}: ${tr(l, sz, "name")}`,
        `${l === "ar" ? "الكارت" : "Card"}: ${cd ? tr(l, cd, "name") : ""}${to ? ` · ${d.to} ${to}` : ""}`,
        ...(chosen.length ? [`${d.addons}: ${chosen.map((a) => tr(l, a, "name")).join(l === "ar" ? "، " : ", ")}`] : []),
      ];
    };
    cart.add({
      kind: "product",
      slug: p.slug,
      size: sz.slug,
      card: { design: card, to, from, message: msg, anon: false },
      addons,
      qty: 1,
      name_ar: p.name_ar,
      name_en: p.name_en ?? p.name_ar,
      image: p.image,
      unit: total,
      lines_ar: lines("ar"),
      lines_en: lines("en"),
    });
    setAdded(true);
    setMsg("");
    setTo("");
    setFrom("");
    setAddons([]);
  };

  const goTo = (i: number) => {
    setShot(i);
    const el = rail.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };
  const onRailScroll = () => {
    const r = rail.current;
    if (!r) return;
    setShot(Math.round(Math.abs(r.scrollLeft) / r.clientWidth));
  };

  const field = "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base outline-none focus:border-primary";

  return (
    <div className="mt-4 grid items-start gap-6 pb-24 md:grid-cols-2 md:gap-10 md:pb-0">
      {/* gallery: swipe on phones, thumbnails on larger screens */}
      <div className="min-w-0 md:sticky md:top-28">
        <div
          ref={rail}
          onScroll={onRailScroll}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto md:mx-0 md:hidden"
          aria-label={name}
        >
          {gallery.map((g, i) => (
            <div key={g + i} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-tile">
              <Image
                src={img(g)}
                alt={i === 0 ? name : ""}
                fill
                priority={i === 0}
                fetchPriority={i === 0 ? "high" : undefined}
                sizes="100vw"
                className={isPhoto(g) ? "object-cover" : "object-contain p-[6%]"}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-1.5 md:hidden">
          {gallery.map((_, i) => (
            <button key={i} type="button" aria-label={t.product.photo(num(lang, i + 1))} onClick={() => goTo(i)} className="grid size-6 place-items-center">
              <span className={`block h-1.5 rounded-full transition-all ${i === shot ? "w-5 bg-primary" : "w-1.5 bg-line"}`} />
            </button>
          ))}
        </div>

        <div className="hidden gap-3 md:grid md:grid-cols-[76px_minmax(0,1fr)]">
          <div className="flex flex-col gap-2">
            {gallery.map((g, i) => (
              <button
                key={g + i}
                type="button"
                aria-pressed={i === shot}
                aria-label={t.product.photo(num(lang, i + 1))}
                onClick={() => setShot(i)}
                className={`relative aspect-square overflow-hidden rounded-xl border bg-tile ${i === shot ? picked : "border-transparent"}`}
              >
                <Image src={img(g)} alt="" fill sizes="76px" className={isPhoto(g) ? "object-cover" : "object-contain p-1.5"} />
              </button>
            ))}
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-tile">
            <Image src={img(gallery[shot])} alt={name} fill sizes="(max-width: 1200px) 45vw, 520px" className={isPhoto(gallery[shot]) ? "object-cover" : "object-contain p-[6%]"} />
          </div>
        </div>
      </div>

      <div className="min-w-0">
        {tr(lang, p, "badge") && <span className="mb-2 inline-block rounded-full bg-blush px-3 py-1 text-xs font-medium text-primary">{tr(lang, p, "badge")}</span>}
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{name}</h1>
        <p className="mt-2 leading-7 text-mute">{tr(lang, p, "description")}</p>
        <p className="mt-4 text-2xl font-semibold">{money(lang, total)}</p>
        <p className="mb-2 text-[13px] text-mute">{t.product.totalNote}</p>

        <Section title={t.product.size}>
          <div className="grid grid-cols-3 gap-2">
            {options.sizes.map((s) => (
              <button
                key={s.slug}
                type="button"
                aria-pressed={size === s.slug}
                onClick={() => setSize(s.slug)}
                className={`flex min-w-0 flex-col items-start rounded-2xl border bg-white px-3 py-3 text-start transition-colors ${size === s.slug ? picked : "border-line hover:border-ink"}`}
              >
                <b className="text-sm font-medium">{tr(lang, s, "name")}</b>
                <small className="text-xs text-mute">{t.product.stems(num(lang, Math.round(p.stems * s.multiplier)))}</small>
                <small className="mt-1 text-sm">{money(lang, sizePrice(p.base_price, s.multiplier))}</small>
              </button>
            ))}
          </div>
        </Section>

        <Section title={t.product.card}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {options.cards.map((c) => {
              const st = c.style as { bg?: string; border?: string };
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={card === c.slug}
                  onClick={() => setCard(c.slug)}
                  className={`flex min-w-0 flex-col gap-1 rounded-2xl border bg-white p-2 text-start transition-colors ${card === c.slug ? picked : "border-line hover:border-ink"}`}
                >
                  <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-tile">
                    {c.image ? (
                      <Image src={img(c.image)} alt="" fill sizes="140px" className="object-contain p-2" />
                    ) : (
                      <span className="block aspect-[7/5] w-3/4 rounded border-2" style={{ background: st.bg, borderColor: st.border }} />
                    )}
                  </span>
                  <b className="line-clamp-2 text-[13px] font-medium leading-5">{tr(lang, c, "name")}</b>
                  <small className="text-xs text-mute">{c.price ? `+${money(lang, c.price)}` : t.product.free}</small>
                </button>
              );
            })}
          </div>
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {t.product.suggestions.map(([k, v]) => (
              <button key={k} type="button" onClick={() => setMsg(v)} className="min-h-10 shrink-0 rounded-full border border-line px-4 text-sm hover:border-ink">
                {k}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              {t.product.to}
              <input value={to} onChange={(e) => setTo(e.target.value)} maxLength={24} className={field} />
            </label>
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              {t.product.from}
              <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={24} className={field} />
            </label>
          </div>
          <label className="mt-3 flex flex-col gap-1.5 text-sm font-medium">
            {t.product.message}
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={160} rows={3} className={`${field} leading-7`} />
            <small className="text-xs font-normal text-mute">{num(lang, msg.length)} / {num(lang, 160)}</small>
          </label>
        </Section>

        <Section title={t.product.addons} aside={t.product.optional}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {options.addons.map((a) => {
              const on = addons.includes(a.slug);
              return (
                <button
                  key={a.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAddons((x) => (on ? x.filter((y) => y !== a.slug) : [...x, a.slug]))}
                  className={`flex min-w-0 flex-col gap-0.5 rounded-2xl border bg-white p-2 text-start transition-colors ${on ? picked : "border-line hover:border-ink"}`}
                >
                  <span className="relative aspect-square overflow-hidden rounded-xl bg-tile">
                    <Image src={img(a.image)} alt="" fill sizes="140px" className={isPhoto(a.image) ? "object-cover" : "object-contain p-2"} />
                  </span>
                  <b className="mt-1 text-[13px] font-medium">{tr(lang, a, "name")}</b>
                  <small className="text-xs text-mute">{on ? `✓ ${t.product.added}` : `+${money(lang, a.price)}`}</small>
                </button>
              );
            })}
          </div>
        </Section>

        <div className="hidden items-center justify-between gap-4 border-t border-line py-5 md:flex">
          <div>
            <small className="text-sm text-mute">{t.product.total}</small>
            <p className="text-2xl font-semibold">{money(lang, total)}</p>
          </div>
          <button type="button" onClick={addToCart} className="min-h-12 flex-1 rounded-full bg-primary px-6 font-bold text-white hover:bg-primary-hover">
            {t.product.add} · {money(lang, total)}
          </button>
        </div>

        <details open className="group border-t border-line py-4">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-medium">
            {t.product.whatsInside}
            <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-7 text-mute">
            <li>{tr(lang, p, "description")}</li>
            <li>{t.product.classicStems(num(lang, p.stems))}</li>
            <li>{t.product.seasonal}</li>
          </ul>
        </details>
        {(p.height_cm || p.width_cm) && (
        <details className="group border-t border-line py-4">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-medium">
            {t.product.dims}
            <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-7 text-mute">
            {p.height_cm && <li>{t.product.height(num(lang, p.height_cm))}</li>}
            {p.width_cm && <li>{t.product.width(num(lang, p.width_cm))}</li>}
          </ul>
        </details>
        )}
        <details className="group border-t border-line py-4">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-medium">
            {t.product.deliveryTitle}
            <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-7 text-mute">
            {t.product.deliveryList.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
        <details className="group border-t border-line py-4">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-medium">
            {t.product.payTitle}
            <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-7 text-mute">
            {t.product.payList.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
        <details className="group border-y border-line py-4">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between font-medium">
            {t.product.care}
            <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-7 text-mute">
            {t.product.careList.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
      </div>

      <AddedSheet lang={lang} open={added} onClose={() => setAdded(false)} name={name} image={p.image} />

      {/* phones: one full-width action with the live total, always under the thumb */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
        <button type="button" onClick={addToCart} className="flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-base font-bold text-white">
          {t.product.add}
          <span aria-hidden="true">·</span>
          {money(lang, total)}
        </button>
      </div>
    </div>
  );
}
