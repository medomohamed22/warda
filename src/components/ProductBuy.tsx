"use client";

import Image from "next/image";
import { useState } from "react";
import type { CardDesign, Product, Size, Addon } from "@/lib/catalog";
import { egp, img, isPhoto, num, sizePrice } from "@/lib/format";

type Props = { product: Product; options: { sizes: Size[]; addons: Addon[]; cards: CardDesign[] } };

const SUGG: [string, string][] = [
  ["عيد ميلاد", "كل سنة وانت أحلى حاجة في حياتي، عقبال مية سنة."],
  ["حب", "بحبك النهارده أكتر من امبارح، وأقل من بكرة."],
  ["اعتذار", "حقك عليّا… والورد ده أول الصلح."],
  ["نجاح", "ألف مبروك! تعبك بان، والجاي أحلى."],
  ["مولود", "حمد الله على السلامة، ويتربّى في عزّكم."],
  ["شكر", "شكراً على كل حاجة حلوة بتعملها."],
];

const pick = "border-rose shadow-[inset_0_0_0_1px_var(--color-rose)]";

export default function ProductBuy({ product: p, options }: Props) {
  const gallery = [p.image, ...p.images];
  const [shot, setShot] = useState(0);
  const [size, setSize] = useState(options.sizes[0]?.slug ?? "std");
  const [card, setCard] = useState(options.cards[0]?.slug ?? "");
  const [msg, setMsg] = useState("");
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [addons, setAddons] = useState<string[]>([]);

  const sz = options.sizes.find((s) => s.slug === size) ?? options.sizes[0];
  const cd = options.cards.find((c) => c.slug === card);
  const total =
    sizePrice(p.base_price, sz?.multiplier ?? 1) +
    (cd?.price ?? 0) +
    options.addons.filter((a) => addons.includes(a.slug)).reduce((s, a) => s + a.price, 0);

  return (
    <div className="mt-4 grid items-start gap-9 md:grid-cols-2">
      <div className="grid gap-3 md:sticky md:top-32 md:grid-cols-[72px_minmax(0,1fr)]">
        <div className="order-2 flex gap-2 md:order-1 md:flex-col">
          {gallery.map((g, i) => (
            <button
              key={g + i}
              type="button"
              aria-pressed={i === shot}
              aria-label={`صورة ${num(i + 1)}`}
              onClick={() => setShot(i)}
              className={`relative aspect-square w-16 overflow-hidden rounded-xl border bg-white md:w-full ${i === shot ? pick : "border-line"}`}
            >
              <Image src={img(g)} alt="" fill sizes="72px" className={isPhoto(g) ? "object-cover" : "object-contain p-1"} />
            </button>
          ))}
        </div>
        <div className="relative order-1 aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-white md:order-2">
          <Image
            src={img(gallery[shot])}
            alt={p.name_ar}
            fill
            priority
            sizes="(max-width: 768px) 92vw, 520px"
            className={isPhoto(gallery[shot]) ? "object-cover" : "object-contain p-[5%]"}
          />
        </div>
      </div>

      <div>
        {p.badge_ar && <span className="mb-2 inline-block rounded-full bg-rose px-3 py-0.5 text-xs font-semibold text-white">{p.badge_ar}</span>}
        <h1 className="font-display text-4xl font-bold">{p.name_ar}</h1>
        <p className="mt-1 text-mute">{p.description_ar}</p>
        <p className="mt-3 font-display text-3xl font-bold">{egp(total)}</p>
        <p className="text-[13px] text-mute">شامل الكارت والإضافات · التوصيل بيتحسب حسب المنطقة</p>

        <section className="mt-5 border-t border-line pt-5">
          <h2 className="mb-3 font-display text-lg font-semibold">الحجم</h2>
          <div className="grid grid-cols-3 gap-2">
            {options.sizes.map((s) => (
              <button
                key={s.slug}
                type="button"
                aria-pressed={size === s.slug}
                onClick={() => setSize(s.slug)}
                className={`flex flex-col rounded-2xl border bg-white p-3 text-start ${size === s.slug ? pick : "border-line"}`}
              >
                <b>{s.name_ar}</b>
                <small className="text-mute">{num(Math.round(p.stems * s.multiplier))} وردة</small>
                <small className="text-mute">{egp(sizePrice(p.base_price, s.multiplier))}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-5 border-t border-line pt-5">
          <h2 className="mb-3 font-display text-lg font-semibold">الكارت والرسالة</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {options.cards.map((c) => {
              const st = c.style as { bg?: string; border?: string };
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={card === c.slug}
                  onClick={() => setCard(c.slug)}
                  className={`flex flex-col gap-1 rounded-2xl border bg-white p-2 text-start text-sm ${card === c.slug ? pick : "border-line"}`}
                >
                  <span className="relative grid aspect-square place-items-center overflow-hidden rounded-xl bg-soft">
                    {c.image ? (
                      <Image src={img(c.image)} alt="" fill sizes="120px" className="object-contain p-2" />
                    ) : (
                      <span className="block aspect-[7/5] w-4/5 rounded border-2" style={{ background: st.bg, borderColor: st.border }} />
                    )}
                  </span>
                  <b className="text-[13px]">{c.name_ar}</b>
                  <small className="text-mute">{c.price ? `+${egp(c.price)}` : "مجاني"}</small>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGG.map(([k, v]) => (
              <button key={k} type="button" onClick={() => setMsg(v)} className="min-h-10 rounded-full border border-line px-3.5 text-sm">
                {k}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[15px] font-medium">
              إلى
              <input value={to} onChange={(e) => setTo(e.target.value)} maxLength={24} className="rounded-xl border border-line px-3.5 py-2.5 text-base font-normal" />
            </label>
            <label className="flex flex-col gap-1 text-[15px] font-medium">
              من
              <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={24} className="rounded-xl border border-line px-3.5 py-2.5 text-base font-normal" />
            </label>
          </div>
          <label className="mt-3 flex flex-col gap-1 text-[15px] font-medium">
            الرسالة
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={160} rows={3} className="rounded-xl border border-line px-3.5 py-2.5 text-base font-normal leading-7" />
            <small className="text-[13px] font-normal text-mute">{num(msg.length)} / ١٦٠</small>
          </label>
        </section>

        <section className="mt-5 border-t border-line pt-5">
          <h2 className="mb-3 font-display text-lg font-semibold">ضيف لمستك <small className="font-sans text-sm font-normal text-mute">اختياري</small></h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {options.addons.map((a) => {
              const on = addons.includes(a.slug);
              return (
                <button
                  key={a.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAddons((x) => (on ? x.filter((y) => y !== a.slug) : [...x, a.slug]))}
                  className={`flex flex-col gap-0.5 rounded-2xl border bg-white p-2 text-start text-sm ${on ? pick : "border-line"}`}
                >
                  <span className="relative aspect-square overflow-hidden rounded-xl bg-white">
                    <Image src={img(a.image)} alt="" fill sizes="120px" className={isPhoto(a.image) ? "object-cover" : "object-contain p-2"} />
                  </span>
                  <b>{a.name_ar}</b>
                  <small className="text-mute">+{egp(a.price)}</small>
                  {on && <small className="font-semibold text-rose">✓ مضاف</small>}
                </button>
              );
            })}
          </div>
        </section>

        <div className="sticky bottom-0 z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white py-4">
          <div>
            <small className="text-mute">الإجمالي</small>
            <p className="font-display text-2xl font-bold">{egp(total)}</p>
          </div>
          <button type="button" disabled className="min-h-12 flex-1 rounded-full bg-rose px-6 font-semibold text-white opacity-60 sm:max-w-xs" title="السلة والدفع في المرحلة الجاية">
            الطلب أونلاين قريباً
          </button>
        </div>

        <details open className="border-t border-line py-3">
          <summary className="cursor-pointer font-semibold">إيه اللي في البوكيه</summary>
          <ul className="mt-2 list-disc ps-5 text-mute">
            <li>{p.description_ar}</li>
            <li>عدد الورد في الحجم الكلاسيك: {num(p.stems)} وردة</li>
            <li>الشكل ممكن يختلف شوية حسب الموسم، مع الحفاظ على نفس الألوان والقيمة</li>
          </ul>
        </details>
        <details className="border-t border-line py-3">
          <summary className="cursor-pointer font-semibold">العناية بالورد</summary>
          <ul className="mt-2 list-disc ps-5 text-mute">
            <li>قصّ الساق بزاوية واحد سم كل يومين</li>
            <li>غيّر المية كل يوم، وبعّده عن الشمس والتكييف</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
