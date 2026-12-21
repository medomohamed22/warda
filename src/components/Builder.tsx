"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import AddedSheet from "@/components/AddedSheet";
import { cart } from "@/lib/cart";
import type { Addon, CardDesign, Container, Flower, WrapColor } from "@/lib/catalog";
import { img, isPhoto } from "@/lib/format";
import { money, num, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

type Props = { lang: Lang; flowers: Flower[]; containers: Container[]; wraps: WrapColor[]; cards: CardDesign[]; addons: Addon[] };

const MIN = 5;
const MAX = 100;
const picked = "border-primary ring-1 ring-primary";

function Step({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-line p-4 sm:p-6">
      <h2 className="flex items-center gap-3 text-lg font-bold">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm text-white">{n}</span>
        {title}
      </h2>
      {hint && <p className="mt-1 text-sm text-mute">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function Builder({ lang, flowers, containers, wraps, cards, addons: addonList }: Props) {
  const t = getDict(lang);
  const b = t.build;
  const [cont, setCont] = useState(containers[0]?.slug ?? "wrap");
  const [paper, setPaper] = useState(wraps[0]?.slug ?? "");
  const [pick, setPick] = useState<Record<string, string>>({});
  const [qty, setQty] = useState<Record<string, number>>({});
  const [card, setCard] = useState(cards[0]?.slug ?? "");
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [msg, setMsg] = useState("");
  const [addons, setAddons] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [added, setAdded] = useState(false);

  const container = containers.find((c) => c.slug === cont) ?? containers[0];
  const cardRow = cards.find((c) => c.slug === card);
  const lines = useMemo(
    () =>
      Object.entries(qty)
        .filter(([, v]) => v > 0)
        .map(([k, v]) => {
          const [f, c] = k.split("|");
          const fl = flowers.find((x) => x.slug === f)!;
          const col = fl.colors.find((x) => x.slug === c)!;
          return { flower: fl, color: col, qty: v, price: fl.price_per_stem * v };
        })
        .filter((l) => l.flower && l.color),
    [qty, flowers],
  );
  const stems = lines.reduce((a, l) => a + l.qty, 0);
  const flowerTotal = lines.reduce((a, l) => a + l.price, 0);
  const addonTotal = addonList.filter((a) => addons.includes(a.slug)).reduce((a, x) => a + x.price, 0);
  const total = flowerTotal + (container?.price ?? 0) + (cardRow?.price ?? 0) + addonTotal;

  const bump = (f: Flower, d: number) => {
    const c = pick[f.slug] ?? f.colors[0]?.slug;
    if (!c) return;
    const k = `${f.slug}|${c}`;
    setQty((q) => {
      const next = Math.max(0, (q[k] ?? 0) + d);
      if (d > 0 && stems >= MAX) return q;
      return { ...q, [k]: next };
    });
  };

  const add = () => {
    if (stems < MIN || !container) return;
    const describe = (l: Lang) => {
      const d = getDict(l);
      const sep = l === "ar" ? "، " : ", ";
      const wrap = wraps.find((w) => w.slug === paper);
      const chosen = addonList.filter((a) => addons.includes(a.slug));
      return [
        tr(l, container, "name") + (container.slug === "wrap" && wrap ? ` · ${tr(l, wrap, "name")}` : ""),
        lines.map((x) => `${num(l, x.qty)} ${tr(l, x.flower, "name")} ${tr(l, x.color, "name")}`).join(sep),
        `${l === "ar" ? "الكارت" : "Card"}: ${cardRow ? tr(l, cardRow, "name") : ""}${to ? ` · ${d.product.to} ${to}` : ""}`,
        ...(chosen.length ? [`${d.product.addons}: ${chosen.map((a) => tr(l, a, "name")).join(sep)}`] : []),
        ...(note ? [`${d.build.note}: ${note}`] : []),
      ];
    };
    cart.add({
      kind: "custom",
      container: container.slug,
      paper: container.slug === "wrap" ? paper : undefined,
      flowers: lines.map((l) => ({ flower: l.flower.slug, color: l.color.slug, qty: l.qty })),
      note,
      card: { design: card, to, from, message: msg, anon: false },
      addons,
      qty: 1,
      name_ar: getDict("ar").build.name,
      name_en: getDict("en").build.name,
      image: container.image,
      unit: total,
      lines_ar: describe("ar"),
      lines_en: describe("en"),
    });
    setAdded(true);
  };

  const field = "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base outline-none focus:border-primary";

  return (
    <div className="grid items-start gap-6 pb-28 lg:grid-cols-[minmax(0,1fr)_360px] lg:pb-0">
      <div className="flex min-w-0 flex-col gap-4">
        <Step n={num(lang, 1)} title={b.step1} hint={b.step1Hint}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {containers.map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={cont === c.slug}
                onClick={() => setCont(c.slug)}
                className={`flex min-w-0 flex-col gap-1 rounded-2xl border bg-white p-2 text-start ${cont === c.slug ? picked : "border-line hover:border-ink"}`}
              >
                <span className="relative aspect-square overflow-hidden rounded-xl bg-tile">
                  <Image src={img(c.image)} alt="" fill sizes="140px" className={isPhoto(c.image) ? "object-cover" : "object-contain p-1.5"} />
                </span>
                <b className="text-[13px] leading-5">{tr(lang, c, "name")}</b>
                <small className="text-xs text-mute">{c.price ? `+${money(lang, c.price)}` : t.product.free}</small>
              </button>
            ))}
          </div>
          {cont === "wrap" && (
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-semibold">{b.paper}</legend>
              <div className="flex flex-wrap gap-2">
                {wraps.map((w) => (
                  <button
                    key={w.slug}
                    type="button"
                    aria-pressed={paper === w.slug}
                    aria-label={tr(lang, w, "name")}
                    title={tr(lang, w, "name")}
                    onClick={() => setPaper(w.slug)}
                    className={`size-11 rounded-full border-2 border-white ${paper === w.slug ? "ring-2 ring-ink" : "ring-1 ring-line"}`}
                    style={{ background: w.hex }}
                  />
                ))}
              </div>
            </fieldset>
          )}
        </Step>

        <Step n={num(lang, 2)} title={b.step2} hint={b.step2Hint(num(lang, MIN))}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {flowers.map((f) => {
              const c = pick[f.slug] ?? f.colors[0]?.slug;
              const col = f.colors.find((x) => x.slug === c) ?? f.colors[0];
              if (!col) return null;
              const n = qty[`${f.slug}|${col.slug}`] ?? 0;
              const any = Object.entries(qty).some(([k, v]) => k.startsWith(`${f.slug}|`) && v > 0);
              return (
                <div key={f.slug} className={`flex min-w-0 flex-col gap-1.5 rounded-2xl border p-2.5 ${any ? picked : "border-line"}`}>
                  <span className="relative aspect-square overflow-hidden rounded-xl bg-tile">
                    <Image src={img(col.image)} alt={`${tr(lang, f, "name")} ${tr(lang, col, "name")}`} fill sizes="(max-width: 640px) 45vw, 180px" className="object-contain p-2" />
                  </span>
                  <b className="text-sm">{tr(lang, f, "name")}</b>
                  <small className="text-xs text-mute">
                    {money(lang, f.price_per_stem)} {b.perStem} · {tr(lang, col, "name")}
                  </small>
                  {f.colors.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      {f.colors.map((x) => (
                        <button
                          key={x.slug}
                          type="button"
                          aria-pressed={x.slug === col.slug}
                          aria-label={tr(lang, x, "name")}
                          title={tr(lang, x, "name")}
                          onClick={() => setPick((p) => ({ ...p, [f.slug]: x.slug }))}
                          className={`size-7 rounded-full border-2 border-white ${x.slug === col.slug ? "ring-2 ring-ink" : "ring-1 ring-line"}`}
                          style={{ background: x.hex }}
                        />
                      ))}
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between rounded-full bg-tile p-0.5">
                    <button type="button" onClick={() => bump(f, -1)} disabled={!n} aria-label={`${b.less}: ${tr(lang, f, "name")}`} className="grid size-9 place-items-center rounded-full bg-white text-lg disabled:opacity-40">−</button>
                    <output className="font-bold">{num(lang, n)}</output>
                    <button type="button" onClick={() => bump(f, 1)} aria-label={`${b.more}: ${tr(lang, f, "name")}`} className="grid size-9 place-items-center rounded-full bg-primary text-lg text-white">+</button>
                  </div>
                </div>
              );
            })}
          </div>
        </Step>

        <Step n={num(lang, 3)} title={b.step3}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {cards.map((c) => {
              const st = c.style as { bg?: string; border?: string };
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={card === c.slug}
                  onClick={() => setCard(c.slug)}
                  className={`flex min-w-0 flex-col gap-1 rounded-2xl border bg-white p-2 text-start ${card === c.slug ? picked : "border-line hover:border-ink"}`}
                >
                  <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-tile">
                    {c.image ? (
                      <Image src={img(c.image)} alt="" fill sizes="140px" className="object-contain p-2" />
                    ) : (
                      <span className="block aspect-[7/5] w-3/4 rounded border-2" style={{ background: st.bg, borderColor: st.border }} />
                    )}
                  </span>
                  <b className="line-clamp-2 text-[13px] leading-5">{tr(lang, c, "name")}</b>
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
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold">
              {t.product.to}
              <input value={to} onChange={(e) => setTo(e.target.value)} maxLength={24} className={field} />
            </label>
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold">
              {t.product.from}
              <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={24} className={field} />
            </label>
          </div>
          <label className="mt-3 flex flex-col gap-1.5 text-sm font-semibold">
            {t.product.message}
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={160} rows={3} className={`${field} leading-7`} />
            <small className="text-xs font-normal text-mute">{num(lang, msg.length)} / {num(lang, 160)}</small>
          </label>
        </Step>

        <Step n={num(lang, 4)} title={b.step4} hint={t.product.optional}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {addonList.map((a) => {
              const on = addons.includes(a.slug);
              return (
                <button
                  key={a.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAddons((x) => (on ? x.filter((y) => y !== a.slug) : [...x, a.slug]))}
                  className={`flex min-w-0 flex-col gap-0.5 rounded-2xl border bg-white p-2 text-start ${on ? picked : "border-line hover:border-ink"}`}
                >
                  <span className="relative aspect-square overflow-hidden rounded-xl bg-tile">
                    <Image src={img(a.image)} alt="" fill sizes="140px" className={isPhoto(a.image) ? "object-cover" : "object-contain p-2"} />
                  </span>
                  <b className="mt-1 text-[13px]">{tr(lang, a, "name")}</b>
                  <small className="text-xs text-mute">{on ? `✓ ${t.product.added}` : `+${money(lang, a.price)}`}</small>
                </button>
              );
            })}
          </div>
          <label className="mt-4 flex flex-col gap-1.5 text-sm font-semibold">
            {b.note}
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={2} placeholder={b.notePh} className={field} />
          </label>
        </Step>
      </div>

      <aside className="rounded-3xl bg-tile p-5 lg:sticky lg:top-28" aria-live="polite">
        <h2 className="text-lg font-bold">{b.summary}</h2>
        {container && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-2">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-tile">
              <Image src={img(container.image)} alt="" fill sizes="56px" className={isPhoto(container.image) ? "object-cover" : "object-contain p-1"} />
            </span>
            <div className="min-w-0">
              <b className="block text-sm">{tr(lang, container, "name")}</b>
              {cont === "wrap" && <small className="text-xs text-mute">{tr(lang, wraps.find((w) => w.slug === paper) ?? wraps[0], "name")}</small>}
            </div>
          </div>
        )}
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="font-semibold">{b.stems(num(lang, stems))}</span>
          {stems < MIN && <span className="text-mute">{b.min(num(lang, MIN - stems))}</span>}
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white">
          <i className="block h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (stems / 40) * 100)}%` }} />
        </div>
        {lines.length ? (
          <ul className="mt-3 max-h-56 space-y-2 overflow-auto">
            {lines.map((l) => (
              <li key={l.flower.slug + l.color.slug} className="flex items-center gap-2 text-sm">
                <span className="relative size-8 shrink-0"><Image src={img(l.color.image)} alt="" fill sizes="32px" className="object-contain" /></span>
                <span className="min-w-0 flex-1 truncate">{num(lang, l.qty)} × {tr(lang, l.flower, "name")} {tr(lang, l.color, "name")}</span>
                <b className="shrink-0">{money(lang, l.price)}</b>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-mute">{b.nothing}</p>
        )}
        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-dashed border-line pt-3 text-sm">
          <dt className="text-mute">{b.flowers}</dt>
          <dd>{money(lang, flowerTotal)}</dd>
          {container && (
            <>
              <dt className="text-mute">{tr(lang, container, "name")}</dt>
              <dd>{container.price ? money(lang, container.price) : t.product.free}</dd>
            </>
          )}
          {!!cardRow?.price && (
            <>
              <dt className="text-mute">{tr(lang, cardRow, "name")}</dt>
              <dd>{money(lang, cardRow.price)}</dd>
            </>
          )}
          {!!addonTotal && (
            <>
              <dt className="text-mute">{t.product.addons}</dt>
              <dd>{money(lang, addonTotal)}</dd>
            </>
          )}
        </dl>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-mute">{t.product.total}</span>
          <b className="text-2xl">{money(lang, total)}</b>
        </div>
        <button type="button" onClick={add} disabled={stems < MIN} className="mt-4 hidden min-h-12 w-full rounded-full bg-primary font-bold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 lg:block">
          {b.add}
        </button>
        <p className="mt-3 text-[13px] leading-6 text-mute">{b.handmade}</p>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white/95 px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <div className="min-w-0">
          <small className="block text-xs text-mute">{b.stems(num(lang, stems))}</small>
          <b className="text-lg">{money(lang, total)}</b>
        </div>
        <button type="button" onClick={add} disabled={stems < MIN} className="min-h-12 flex-1 rounded-full bg-primary px-4 font-bold text-white disabled:opacity-50">
          {stems < MIN ? b.min(num(lang, MIN - stems)) : b.add}
        </button>
      </div>

      <AddedSheet lang={lang} open={added} onClose={() => setAdded(false)} name={b.name} image={container?.image ?? "prod-pink-kraft"} />
    </div>
  );
}
