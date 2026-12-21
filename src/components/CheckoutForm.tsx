"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { submitOrder } from "@/app/[lang]/checkout/actions";
import { useCity } from "@/components/CityPicker";
import { cart, useCart, type CartItem } from "@/lib/cart";
import type { Area, Slot } from "@/lib/catalog";
import { img, isPhoto } from "@/lib/format";
import { money, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

type Props = { lang: Lang; areas: Area[]; slots: Slot[] };
const PHONE = /^01[0125]\d{8}$/;
const cairoToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
const plusDays = (d: string, n: number) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
const digits = (s: string) => s.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "");

export default function CheckoutForm({ lang, areas, slots }: Props) {
  const { items } = useCart();
  const t = getDict(lang);
  if (!items.length)
    return (
      <div className="py-12 text-center">
        <p className="text-mute">{t.checkout.empty}</p>
        <Link href={`/${lang}/shop`} className="mt-5 inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-bold text-white">{t.cart.cta}</Link>
      </div>
    );
  return <Form lang={lang} areas={areas} slots={slots} items={items} />;
}

function Form({ lang, areas, slots, items }: Props & { items: CartItem[] }) {
  const t = getDict(lang);
  const c = t.checkout;
  const router = useRouter();
  const today = cairoToday();
  const city = useCity();
  const firstInCity = areas.find((a) => (a.city_en ?? "").toLowerCase() === city)?.id ?? areas[0]?.id ?? 0;
  const [who, setWho] = useState<"gift" | "me">("gift");
  const [f, setF] = useState({ rName: "", rPhone: "", area: firstInCity, street: "", floor: "", mark: "", sName: "", sPhone: "" });
  const [noAddr, setNoAddr] = useState(false);
  const [surprise, setSurprise] = useState(false);
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState(slots[0]?.slug ?? "");
  const [pay, setPay] = useState<"instapay" | "cod">("instapay");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const area = areas.find((a) => a.id === f.area);
  const sl = slots.find((s) => s.slug === slot);
  const subtotal = items.reduce((a, i) => a + i.unit * i.qty, 0);
  const fee = (area?.fee ?? 0) + (sl?.extra_fee ?? 0);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: k === "area" ? Number(e.target.value) : e.target.value }));

  const isMe = who === "me";
  const rName = isMe ? f.sName : f.rName;
  const rPhone = isMe ? f.sPhone : f.rPhone;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const problems: string[] = [];
    if (!rName.trim()) problems.push(c.errors[isMe ? "invalid_sender_name" : "invalid_recipient_name"]);
    if (!PHONE.test(digits(rPhone))) problems.push(c.errors[isMe ? "invalid_sender_phone" : "invalid_recipient_phone"]);
    if (!isMe && !f.sName.trim()) problems.push(c.errors.invalid_sender_name);
    if (!isMe && !PHONE.test(digits(f.sPhone))) problems.push(c.errors.invalid_sender_phone);
    if (!noAddr && !f.street.trim()) problems.push(c.errors.invalid_address);
    if (problems.length) {
      setError(problems.join(" "));
      return;
    }
    const payload = {
      lang,
      payment: isMe ? pay : "instapay",
      recipient: {
        name: rName.trim(),
        phone: digits(rPhone),
        is_sender: isMe,
        unknown_address: noAddr,
        surprise,
        area_id: f.area,
        address: noAddr ? null : { street: f.street.trim(), floor: f.floor.trim(), landmark: f.mark.trim() },
      },
      sender: { name: (isMe ? rName : f.sName).trim(), phone: digits(isMe ? rPhone : f.sPhone) },
      delivery: { date, slot },
      items: items.map((i) =>
        i.kind === "product"
          ? { kind: "product", slug: i.slug, size: i.size, qty: i.qty, card: i.card, addons: i.addons }
          : { kind: "custom", container: i.container, paper: i.paper, flowers: i.flowers, note: i.note, qty: i.qty, card: i.card, addons: i.addons },
      ),
    };
    start(async () => {
      const res = await submitOrder(payload);
      if (!res.ok) {
        setError(c.errors[res.code] ?? c.errors.generic);
        return;
      }
      try {
        sessionStorage.setItem("warda-last-order", JSON.stringify({ ...res.order, payment: payload.payment, phone: payload.sender.phone }));
      } catch {}
      cart.clear();
      router.push(`/${lang}/order-placed`);
    });
  };

  const field = "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base outline-none focus:border-primary";
  const label = "flex min-w-0 flex-col gap-1.5 text-sm font-semibold";
  const box = "rounded-3xl border border-line p-4 sm:p-6";

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-6 pb-10 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-4">
        <section className={box}>
          <h2 className="mb-3 text-lg font-bold">{c.who}</h2>
          <div className="grid grid-cols-2 gap-2">
            {(["gift", "me"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={who === k} onClick={() => { setWho(k); if (k === "gift") setPay("instapay"); }}
                className={`min-h-12 rounded-2xl border text-sm font-semibold ${who === k ? "border-primary bg-blush text-primary ring-1 ring-primary" : "border-line"}`}>
                {k === "gift" ? c.gift : c.me}
              </button>
            ))}
          </div>
          {!isMe && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className={label}>{c.rName}<input value={f.rName} onChange={set("rName")} autoComplete="off" maxLength={60} className={field} /></label>
              <label className={label}>{c.rPhone}<input value={f.rPhone} onChange={set("rPhone")} inputMode="tel" autoComplete="off" placeholder={c.phonePh} dir="ltr" className={`${field} text-start`} /></label>
            </div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className={label}>
              {c.area}
              <select value={f.area} onChange={set("area")} className={field}>
                {[...new Set(areas.map((a) => tr(lang, a, "city")))].map((cityName) => (
                  <optgroup key={cityName} label={cityName}>
                    {areas.filter((a) => tr(lang, a, "city") === cityName).map((a) => (
                      <option key={a.id} value={a.id}>{tr(lang, a, "name")} — {money(lang, a.fee)}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>
          {!isMe && (
            <label className="mt-3 flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" checked={noAddr} onChange={(e) => setNoAddr(e.target.checked)} className="size-5 accent-primary" />
              {c.noAddr}
            </label>
          )}
          {(!noAddr || isMe) && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className={`${label} sm:col-span-2`}>{c.street}<input value={f.street} onChange={set("street")} autoComplete="street-address" maxLength={120} className={field} /></label>
              <label className={label}>{c.floor}<input value={f.floor} onChange={set("floor")} maxLength={40} className={field} /></label>
              <label className={label}>{c.mark}<input value={f.mark} onChange={set("mark")} maxLength={80} className={field} /></label>
            </div>
          )}
          {!isMe && (
            <label className="mt-3 flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" checked={surprise} onChange={(e) => setSurprise(e.target.checked)} className="size-5 accent-primary" />
              {c.surprise}
            </label>
          )}
        </section>

        <section className={box}>
          <h2 className="mb-3 text-lg font-bold">{c.delivery}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>{c.date}<input type="date" value={date} min={today} max={plusDays(today, 60)} onChange={(e) => setDate(e.target.value || today)} className={field} /></label>
            <label className={label}>
              {c.slot}
              <select value={slot} onChange={(e) => setSlot(e.target.value)} className={field}>
                {slots.map((s) => (
                  <option key={s.slug} value={s.slug}>{tr(lang, s, "label")}{s.extra_fee ? ` (+${money(lang, s.extra_fee)})` : ""}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className={box}>
          <h2 className="mb-3 text-lg font-bold">{c.you}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>{c.sName}<input value={f.sName} onChange={set("sName")} autoComplete="name" maxLength={60} className={field} /></label>
            <label className={label}>{c.sPhone}<input value={f.sPhone} onChange={set("sPhone")} inputMode="tel" autoComplete="tel" placeholder={c.phonePh} dir="ltr" className={`${field} text-start`} /></label>
          </div>
        </section>

        <section className={box}>
          <h2 className="mb-3 text-lg font-bold">{c.payment}</h2>
          <div className="flex flex-col gap-2">
            {(["instapay", "cod", "card"] as const).map((k) => {
              const disabled = k === "card" || (k === "cod" && !isMe);
              const on = pay === k;
              return (
                <label key={k} className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 ${on ? "border-primary ring-1 ring-primary" : "border-line"} ${disabled ? "opacity-50" : "cursor-pointer"}`}>
                  <input type="radio" name="pay" value={k} checked={on} disabled={disabled} onChange={() => setPay(k as "instapay" | "cod")} className="size-5 accent-primary" />
                  <span>
                    <b className="block text-sm">{c.pays[k][0]}</b>
                    <small className="text-xs text-mute">{c.pays[k][1]}</small>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="rounded-3xl bg-tile p-5 lg:sticky lg:top-28">
        <h2 className="text-lg font-bold">{c.summary}</h2>
        <ul className="mt-3 space-y-3">
          {items.map((i) => (
            <li key={i.key} className="flex gap-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white">
                <Image src={img(i.image)} alt="" fill sizes="56px" className={isPhoto(i.image) ? "object-cover" : "object-contain p-1"} />
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <b className="block truncate">{i.qty > 1 ? `${i.qty} × ` : ""}{lang === "ar" ? i.name_ar : i.name_en}</b>
                <span className="line-clamp-1 text-xs text-mute">{(lang === "ar" ? i.lines_ar : i.lines_en)[0]}</span>
              </div>
              <b className="shrink-0 text-sm">{money(lang, i.unit * i.qty)}</b>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-dashed border-line pt-3 text-sm">
          <dt className="text-mute">{c.items}</dt>
          <dd>{money(lang, subtotal)}</dd>
          <dt className="text-mute">{c.deliveryFee}{area ? ` (${tr(lang, area, "name")})` : ""}</dt>
          <dd>{money(lang, fee)}</dd>
        </dl>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-mute">{c.total}</span>
          <b className="text-2xl">{money(lang, subtotal + fee)}</b>
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl bg-blush p-3 text-sm font-semibold text-primary">{error}</p>}
        <button type="submit" disabled={pending} className="mt-4 min-h-12 w-full rounded-full bg-primary font-bold text-white hover:bg-primary-hover disabled:opacity-60">
          {pending ? c.placing : c.place}
        </button>
        <p className="mt-2 text-center text-[13px] text-mute">{t.cart.noAccount}</p>
      </aside>
    </form>
  );
}
