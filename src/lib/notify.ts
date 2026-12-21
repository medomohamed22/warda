import "server-only";
import { getDelivery, getOptions, getProducts, type OrderResult } from "@/lib/catalog";

type Payload = {
  payment?: string;
  recipient?: { name?: string; area_id?: number; surprise?: boolean; unknown_address?: boolean };
  sender?: { name?: string; phone?: string };
  items?: { kind?: string; slug?: string; size?: string; qty?: number; flowers?: { qty?: number }[] }[];
};

const PAY: Record<string, string> = { instapay: "إنستاباي", cod: "كاش عند الاستلام", card: "فيزا", apple_pay: "Apple Pay", google_pay: "Google Pay", wallet: "محفظة" };
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const egp = (n: number) => `${n.toLocaleString("ar-EG")} ج.م`;

/** Emails the shop owner about a new order through Resend. Never throws: a failed email must not fail the order. */
export async function notifyNewOrder(order: OrderResult, payload: unknown, siteUrl: string): Promise<void> {
  try {
    const p = (payload ?? {}) as Payload;
    const [products, { sizes }, { areas, slots }] = await Promise.all([getProducts(), getOptions(), getDelivery()]);
    const area = areas.find((a) => a.id === Number(p.recipient?.area_id));
    const slot = slots.find((s) => s.slug === order.slot);
    const lines = (p.items ?? []).map((it) => {
      const qty = it.qty ?? 1;
      if (it.kind === "custom") {
        const stems = (it.flowers ?? []).reduce((n, f) => n + (f.qty ?? 0), 0);
        return `${qty} × بوكيه من تصميم العميل (${stems} وردة)`;
      }
      const name = products.find((x) => x.slug === it.slug)?.name_ar ?? it.slug;
      const size = sizes.find((s) => s.slug === it.size)?.name_ar;
      return `${qty} × ${name}${size ? ` — ${size}` : ""}`;
    });
    const date = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${order.delivery_date}T00:00:00Z`));
    const flags = [p.recipient?.surprise && "مفاجأة", p.recipient?.unknown_address && "العنوان مش معروف — اتصل بالمستلم"].filter(Boolean);

    const row = (k: string, v: string) => `<tr><td style="padding:6px 0;color:#7a6a6e">${k}</td><td style="padding:6px 0;font-weight:700">${v}</td></tr>`;
    const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:520px;margin:auto;color:#2a1e22">
<h2 style="color:#9e2a4a;margin:0 0 4px">طلب جديد ${esc(order.order_no)}</h2>
<p style="margin:0 0 16px;font-size:20px;font-weight:700">${egp(order.total)}</p>
<table style="width:100%;border-collapse:collapse;font-size:15px">
${row("التوصيل", `${esc(date)} · ${esc(slot?.label_ar ?? order.slot)}`)}
${row("المنطقة", esc(area ? `${area.city_ar} — ${area.name_ar}` : "—"))}
${row("المستلم", esc(p.recipient?.name))}
${row("المُرسِل", `${esc(p.sender?.name)} · <span dir="ltr">${esc(p.sender?.phone)}</span>`)}
${row("الدفع", esc(PAY[p.payment ?? ""] ?? p.payment))}
${flags.length ? row("تنبيه", esc(flags.join(" · "))) : ""}
</table>
<ul style="padding-inline-start:18px;font-size:15px">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
<a href="${esc(siteUrl)}/admin" style="display:inline-block;background:#9e2a4a;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700">افتح الطلب في لوحة التحكم</a>
</div>`;

    await sendOwnerEmail(`طلب جديد ${order.order_no} — ${egp(order.total)}`, html);
  } catch (e) {
    console.error("order email failed", e);
  }
}

/** Tells the owner a customer uploaded an InstaPay transfer screenshot. Never throws. */
export async function notifyPaymentProof(orderNo: string, total: number, siteUrl: string): Promise<void> {
  try {
    const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:520px;margin:auto;color:#2a1e22">
<h2 style="color:#9e2a4a;margin:0 0 4px">إيصال تحويل جديد ${esc(orderNo)}</h2>
<p style="margin:0 0 16px">العميل رفع صورة تحويل InstaPay بمبلغ <b>${egp(total)}</b>. راجعها مع تطبيق البنك قبل تأكيد الدفع.</p>
<a href="${esc(siteUrl)}/admin" style="display:inline-block;background:#9e2a4a;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700">راجع الإيصال في لوحة التحكم</a>
</div>`;
    await sendOwnerEmail(`إيصال تحويل ${orderNo} — ${egp(total)}`, html);
  } catch (e) {
    console.error("order email failed", e);
  }
}

async function sendOwnerEmail(subject: string, html: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!key || !to) {
    console.warn("order email skipped: RESEND_API_KEY or ORDER_NOTIFY_EMAIL is not set");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.ORDER_EMAIL_FROM ?? "Warda <onboarding@resend.dev>", to: [to], subject, html }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) console.error("order email failed", res.status, await res.text());
}
