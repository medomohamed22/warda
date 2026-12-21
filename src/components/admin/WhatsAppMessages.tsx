"use client";

import { useEffect, useState } from "react";
import { adminDb, waLink, type Status } from "@/lib/admin";
import type { Order } from "./Orders";

type Msg = { id: string; label: string; text: string };

/** Ready-made WhatsApp messages for the customer; each opens WhatsApp with the text filled in. */
export default function WhatsAppMessages({ order }: { order: Order }) {
  const [instapay, setInstapay] = useState("");
  useEffect(() => {
    adminDb()
      .from("shop_settings")
      .select("value")
      .eq("key", "instapay_address")
      .maybeSingle()
      .then(({ data }) => setInstapay(data?.value ?? ""));
  }, []);

  const phone = order.sender_phone ?? order.recipient_phone;
  const msgs = build(order, window.location.origin, instapay);
  const suggested = suggest(order);

  return (
    <div className="grid gap-2">
      {msgs.map((m) => (
        <a
          key={m.id}
          href={`${waLink(phone)}?text=${encodeURIComponent(m.text)}`}
          target="_blank"
          rel="noreferrer"
          className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${m.id === suggested ? "border-[#1f7a4d] bg-[#1f7a4d]/5" : "border-line"}`}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#1f7a4d] text-white" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.8-1.2s.2-1.1.1-1.2l-.5-.3Z" /></svg>
          </span>
          <span className="min-w-0">
            <b className="block">{m.label}{m.id === suggested && <span className="ms-2 text-xs font-semibold text-[#1f7a4d]">مقترحة دلوقتي</span>}</b>
            <span className="line-clamp-2 text-mute">{m.text}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

function suggest(o: Order): string {
  if (o.payment_method === "instapay" && o.payment_status === "pending" && !o.payment_proof) return "pay";
  const byStatus: Partial<Record<Status, string>> = { new: "confirm", confirmed: "confirm", preparing: o.photo_url ? "photo" : "paid", photo_sent: "photo", out_for_delivery: "out", delivered: "thanks" };
  return byStatus[o.status] ?? "confirm";
}

function build(o: Order, site: string, instapay: string): Msg[] {
  const en = o.lang === "en";
  const name = (o.sender_name ?? o.recipient_name).split(" ")[0];
  const date = new Intl.DateTimeFormat(en ? "en-GB" : "ar-EG", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${o.delivery_date}T00:00:00Z`));
  const slot = (en ? o.slot?.label_en : null) ?? o.slot?.label_ar ?? "";
  const track = `${site}/${en ? "en" : "ar"}/track?t=${o.track_token}`;
  const pay = `${site}/${en ? "en" : "ar"}/pay`;
  const total = en ? `EGP ${o.total.toLocaleString("en-US")}` : `${o.total.toLocaleString("ar-EG")} ج.م`;
  const list: Msg[] = [];
  const add = (id: string, label: string, ar: string, enText: string) => list.push({ id, label, text: en ? enText : ar });

  add("confirm", "تأكيد الطلب",
    `أهلاً ${name}، معاك وردة 🌹\nطلبك ${o.order_no} اتأكد، والتوصيل ${date} (${slot}).\nتابع طلبك من هنا: ${track}`,
    `Hi ${name}, this is Warda 🌹\nYour order ${o.order_no} is confirmed for ${date} (${slot}).\nTrack it here: ${track}`);
  if (o.payment_method === "instapay" && o.payment_status === "pending")
    add("pay", "تذكير بالدفع",
      `أهلاً ${name}، طلبك ${o.order_no} مستني تحويل ${total} على InstaPay${instapay ? ` (${instapay})` : ""}.\nبعد التحويل ارفع صورة التحويل من هنا: ${pay}`,
      `Hi ${name}, your order ${o.order_no} is waiting for an InstaPay transfer of ${total}${instapay ? ` to ${instapay}` : ""}.\nAfter transferring, upload the screenshot here: ${pay}`);
  if (o.payment_status === "paid" && o.payment_method !== "cod")
    add("paid", "الدفع وصل",
      `وصلنا تحويلك لطلب ${o.order_no} ✅ شكراً! المنسق بدأ يجهّز البوكيه.`,
      `We received your payment for ${o.order_no} ✅ Thank you! Our florist is preparing your bouquet.`);
  if (o.photo_url)
    add("photo", "صورة البوكيه",
      `بوكيه طلبك ${o.order_no} جاهز 🌹 دي صورته قبل ما يخرج:\n${o.photo_url}`,
      `Your bouquet for ${o.order_no} is ready 🌹 Here it is before it leaves:\n${o.photo_url}`);
  add("out", "خرج للتوصيل",
    `طلبك ${o.order_no} خرج للتوصيل 🚗 هيوصل ${slot}.\nتابعه من هنا: ${track}`,
    `Your order ${o.order_no} is out for delivery 🚗 It will arrive ${slot}.\nTrack it: ${track}`);
  add("thanks", "اتسلّم — شكر",
    `طلبك ${o.order_no} اتسلّم 💐 شكراً إنك اخترت وردة! لو عندك أي ملاحظة إحنا موجودين.`,
    `Your order ${o.order_no} was delivered 💐 Thank you for choosing Warda! Let us know if there's anything we can do.`);
  return list;
}
