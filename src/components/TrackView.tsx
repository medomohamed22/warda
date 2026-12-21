"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { findTracking } from "@/app/[lang]/track/actions";
import { money, num, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import type { Tracking } from "@/lib/catalog";

const STEP: Record<string, number> = { new: 0, confirmed: 1, preparing: 2, photo_sent: 3, out_for_delivery: 4, delivered: 5 };
const toLatin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

export default function TrackView({ lang }: { lang: Lang }) {
  const t = getDict(lang).track;
  const token = useSearchParams().get("t") ?? "";
  const [order, setOrder] = useState<Tracking | null>(null);
  const [error, setError] = useState("");
  const [no, setNo] = useState("");
  const [phone, setPhone] = useState("");
  const [pending, start] = useTransition();
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    if (!token) return;
    start(async () => {
      const res = await findTracking({ token });
      setOrder(res);
      setAsked(true);
    });
  }, [token]);

  function lookup(e: React.FormEvent) {
    e.preventDefault();
    const n = toLatin(no).trim().toUpperCase();
    const orderNo = /^\d+$/.test(n) ? `W-${n}` : n;
    start(async () => {
      const res = await findTracking({ orderNo, phone: toLatin(phone).replace(/\D/g, "") });
      setOrder(res);
      setError(res ? "" : t.notFound);
      if (res) {
        setAsked(true);
        window.history.replaceState(null, "", `?t=${res.track_token}`);
      }
    });
  }

  function refresh() {
    if (!order) return;
    start(async () => setOrder((await findTracking({ token: order.track_token })) ?? order));
  }

  if (token && !asked) return <p className="py-20 text-center text-mute">…</p>;

  if (!order) {
    const field = "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base outline-none focus:border-primary";
    return (
      <div>
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <p className="mt-2 text-mute">{t.lead}</p>
        <form onSubmit={lookup} className="mt-6 grid gap-4 rounded-3xl border border-line p-5">
          <label className="grid gap-1.5 text-sm font-semibold">
            {getDict(lang).pay.orderNo}
            <input value={no} onChange={(e) => setNo(e.target.value)} required dir="ltr" placeholder="W-1001" autoComplete="off" className={field} />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            {getDict(lang).pay.phone}
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required dir="ltr" inputMode="tel" placeholder="01xxxxxxxxx" autoComplete="tel" className={field} />
          </label>
          {(error || (token && asked)) && <p role="alert" className="text-sm font-semibold text-primary">{error || t.notFound}</p>}
          <button disabled={pending} className="min-h-12 rounded-full bg-ink font-bold text-white disabled:opacity-60">{t.find}</button>
        </form>
      </div>
    );
  }

  const step = STEP[order.status] ?? 0;
  const cancelled = order.status === "cancelled";
  const date = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${order.delivery_date}T00:00:00Z`));
  const pay =
    order.payment_method === "cod" ? t.cod
    : order.payment_status === "paid" ? t.paid
    : order.payment_status === "refunded" ? t.refunded
    : order.has_proof ? t.payReview
    : t.payPending;
  const needsPay = order.payment_method === "instapay" && order.payment_status === "pending" && !order.has_proof && !cancelled;

  return (
    <div>
      <p className="text-sm text-mute">{t.title}</p>
      <h1 className="mt-1 text-3xl font-bold" dir="ltr" style={{ textAlign: lang === "ar" ? "right" : "left" }}>{order.order_no}</h1>

      {cancelled ? (
        <p className="mt-6 rounded-2xl bg-tile p-4 font-semibold">{t.cancelled}</p>
      ) : (
        <ol className="mt-6">
          {t.steps.map((s, i) => (
            <li key={s} className="relative flex gap-4 pb-5 last:pb-0">
              {i < t.steps.length - 1 && <span aria-hidden="true" className={`absolute start-[13px] top-7 h-full w-0.5 ${i < step ? "bg-good" : "bg-line"}`} />}
              <span className={`relative grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${i < step ? "bg-good text-white" : i === step ? "bg-primary text-white ring-4 ring-ring" : "bg-tile text-mute"}`}>
                {i < step ? "✓" : num(lang, i + 1)}
              </span>
              <span className={i === step ? "font-bold" : i < step ? "" : "text-mute"} aria-current={i === step ? "step" : undefined}>{s}</span>
            </li>
          ))}
        </ol>
      )}

      {order.photo_url && (
        <section className="mt-6">
          <h2 className="mb-2 font-bold">{t.photo}</h2>
          <a href={order.photo_url} target="_blank" rel="noreferrer" className="relative block aspect-[4/5] overflow-hidden rounded-3xl bg-tile">
            <Image src={order.photo_url} alt={t.photo} fill sizes="(max-width: 640px) 100vw, 512px" className="object-cover" />
          </a>
        </section>
      )}

      <dl className="mt-6 grid gap-3 rounded-3xl bg-tile p-5">
        <div>
          <dt className="text-sm text-mute">{t.delivery}</dt>
          <dd className="font-semibold">{date} · {lang === "ar" ? order.slot_ar : order.slot_en ?? order.slot_ar}</dd>
          <dd className="text-sm">{lang === "ar" ? order.area_ar : order.area_en ?? order.area_ar}</dd>
        </div>
        <div className="border-t border-line pt-3">
          <dt className="text-sm text-mute">{t.items}</dt>
          {order.items.map((it, i) => (
            <dd key={i}>{num(lang, it.qty)} × {lang === "ar" ? it.name_ar : it.name_en}</dd>
          ))}
        </div>
        <div className="border-t border-line pt-3">
          <dt className="text-sm text-mute">{t.payment}</dt>
          <dd className="flex items-center justify-between gap-3">
            <span>{pay}</span>
            <b>{money(lang, order.total)}</b>
          </dd>
        </div>
      </dl>

      {needsPay && (
        <Link href={`/${lang}/pay`} className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-primary font-bold text-white">{t.payNow}</Link>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button onClick={refresh} disabled={pending} className="min-h-11 flex-1 rounded-full border border-line px-5 font-semibold disabled:opacity-60">{t.refresh}</button>
        <button
          onClick={() => {
            window.history.replaceState(null, "", window.location.pathname);
            setOrder(null);
            setAsked(false);
          }}
          className="min-h-11 flex-1 rounded-full border border-line px-5 font-semibold"
        >
          {t.another}
        </button>
      </div>
    </div>
  );
}
