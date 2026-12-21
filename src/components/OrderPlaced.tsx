"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { money, num, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import type { PaymentInfo } from "@/lib/catalog";
import PayBox from "./PayBox";

type Saved = { order_no: string; total: number; payment: string; phone?: string; track_token?: string };
const read = () => {
  try {
    return sessionStorage.getItem("warda-last-order") ?? "";
  } catch {
    return "";
  }
};
const noop = () => () => {};

export default function OrderPlaced({ lang, info }: { lang: Lang; info: PaymentInfo }) {
  const t = getDict(lang).done;
  const raw = useSyncExternalStore(noop, read, () => null);
  if (raw === null) return <div className="min-h-[60vh]" />;
  let saved: Saved | null = null;
  try {
    saved = raw ? (JSON.parse(raw) as Saved) : null;
  } catch {}
  const mine = saved;
  if (!mine)
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <p className="text-mute">{t.missing}</p>
        <Link href={`/${lang}`} className="mt-6 inline-flex min-h-12 items-center rounded-full border border-line px-6 font-semibold">{t.back}</Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-good text-white">
        <svg width="30" height="30" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <h1 className="mt-5 text-3xl font-bold">{t.title}</h1>
      <p className="mt-2 text-mute">
        {t.no}: <b className="text-ink" dir="ltr">{mine.order_no}</b>
      </p>
      {mine.total > 0 && (
        <p className="mt-1 text-mute">
          {t.total}: <b className="text-ink">{money(lang, mine.total)}</b>
        </p>
      )}
      <p className="mt-4 leading-7">{t.text}</p>
      {mine.payment === "instapay" && mine.phone && (
        <div className="mt-6">
          <PayBox lang={lang} orderNo={mine.order_no} phone={mine.phone} total={mine.total} info={info} />
        </div>
      )}
      <ol className="mt-8 space-y-0 text-start">
        {t.steps.map((s, i) => (
          <li key={s} className="relative flex gap-4 pb-5 last:pb-0">
            {i < t.steps.length - 1 && <span aria-hidden="true" className="absolute start-[13px] top-7 h-full w-0.5 bg-line" />}
            <span className={`relative grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${i === 0 ? "bg-primary text-white" : "bg-tile text-mute"}`}>{num(lang, i + 1)}</span>
            <span className={i === 0 ? "font-bold" : "text-mute"}>{s}</span>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {mine.track_token && (
          <Link href={`/${lang}/track?t=${mine.track_token}`} className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-bold text-white">
            {getDict(lang).track.cta}
          </Link>
        )}
        <Link href={`/${lang}`} className="inline-flex min-h-12 items-center rounded-full border border-line px-6 font-semibold">{t.back}</Link>
      </div>
    </div>
  );
}
