"use client";

import { useState, useTransition } from "react";
import { findOrder, type Target } from "@/app/[lang]/pay/actions";
import type { Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import type { PaymentInfo } from "@/lib/catalog";
import PayBox from "./PayBox";

const toLatin = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

export default function PayLookup({ lang, info }: { lang: Lang; info: PaymentInfo }) {
  const t = getDict(lang).pay;
  const [no, setNo] = useState("");
  const [phone, setPhone] = useState("");
  const [target, setTarget] = useState<(Target & { phone: string }) | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = toLatin(no).trim().toUpperCase();
    const ph = toLatin(phone).replace(/\D/g, "");
    const orderNo = /^\d+$/.test(n) ? `W-${n}` : n;
    start(async () => {
      const res = await findOrder(orderNo, ph);
      if (!res.ok) {
        setTarget(null);
        setError(res.code === "not_instapay" ? t.notInstapay : res.code === "not_found" ? t.notFound : t.errGeneric);
        return;
      }
      setError("");
      setTarget({ ...res.target, phone: ph });
    });
  }

  const field = "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base outline-none focus:border-primary";
  return (
    <div className="mt-6 grid gap-6">
      <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-line p-5">
        <label className="grid gap-1.5 text-sm font-semibold">
          {t.orderNo}
          <input value={no} onChange={(e) => setNo(e.target.value)} required dir="ltr" placeholder="W-1001" autoComplete="off" className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          {t.phone}
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required dir="ltr" inputMode="tel" placeholder="01xxxxxxxxx" autoComplete="tel" className={field} />
        </label>
        {error && <p role="alert" className="text-sm font-semibold text-primary">{error}</p>}
        <button disabled={pending} className="min-h-12 rounded-full bg-ink font-bold text-white disabled:opacity-60">{t.find}</button>
      </form>
      {target &&
        (target.payable ? (
          <PayBox key={target.order_no} lang={lang} orderNo={target.order_no} phone={target.phone} total={target.total} info={info} hasProof={target.has_proof} />
        ) : (
          <p className="rounded-2xl bg-tile p-4 text-center font-semibold">{t.closed}</p>
        ))}
    </div>
  );
}
