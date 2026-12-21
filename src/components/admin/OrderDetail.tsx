"use client";

import { useEffect, useRef, useState } from "react";
import { adminDb, uploadPublicImage, egp, field, fmtDate, fmtTime, PAY_STATUS_LABEL, PAYMENT_LABEL, STATUS_LABEL, STATUS_STYLE, STATUSES, waLink, type Status } from "@/lib/admin";
import { shrink } from "@/lib/shrink";
import type { Names, Order } from "./Orders";
import WhatsAppMessages from "./WhatsAppMessages";

// The usual path an order takes; "next step" moves along it.
const FLOW: Status[] = ["new", "confirmed", "preparing", "photo_sent", "out_for_delivery", "delivered"];

export default function OrderDetail({ order, names, onClose, onChange }: { order: Order; names: Names; onClose: () => void; onChange: (o: Order) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState(order.admin_note ?? "");
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoBusy(true);
    setError("");
    const url = await uploadPublicImage("bouquet-photos", order.order_no, await shrink(file, 1600));
    if (!url) {
      setPhotoBusy(false);
      return setError("الصورة مارفعتش. جرّب صورة تانية (JPG أو PNG).");
    }
    // Uploading the photo also moves an early-stage order to "photo sent".
    const early = order.status === "new" || order.status === "confirmed" || order.status === "preparing";
    const patch = { photo_url: url, photo_at: new Date().toISOString(), ...(early ? { status: "photo_sent" as Status } : {}) };
    const { error } = await adminDb().from("orders").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", order.id);
    setPhotoBusy(false);
    if (error) setError("الصورة اترفعت بس ماتحفظتش على الطلب. جرّب تاني.");
    else onChange({ ...order, photo_url: url, ...(early ? { status: "photo_sent" as Status } : {}) });
  }

  useEffect(() => {
    if (!order.payment_proof) return;
    // The bucket is private: ask for a short-lived link only the admin session can get.
    adminDb()
      .storage.from("payment-proofs")
      .createSignedUrl(order.payment_proof, 600)
      .then(({ data }) => setProofUrl(data?.signedUrl ?? null));
  }, [order.payment_proof]);

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  async function save(patch: Partial<Pick<Order, "status" | "payment_status" | "admin_note">>) {
    setBusy(true);
    setError("");
    const { error } = await adminDb()
      .from("orders")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", order.id);
    setBusy(false);
    if (error) setError("ماتحفظش التعديل. جرّب تاني.");
    else onChange({ ...order, ...patch });
  }

  const idx = FLOW.indexOf(order.status);
  const next = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
  const n = (k: string) => names[k] ?? k.split(":").pop();
  const sender = order.recipient_is_sender ? null : { name: order.sender_name, phone: order.sender_phone };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ms-auto h-dvh max-h-dvh w-full max-w-xl bg-tile p-0 backdrop:bg-ink/40"
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-white px-5 py-3">
          <h2 className="text-lg font-extrabold" dir="ltr">{order.order_no}</h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLE[order.status]}`}>{STATUS_LABEL[order.status]}</span>
          <button onClick={onClose} aria-label="إغلاق" className="ms-auto grid size-10 place-items-center rounded-full text-2xl hover:bg-tile">×</button>
        </div>

        <div className="grid gap-3 p-4">
          {error && <p role="alert" className="rounded-xl bg-blush p-3 text-sm font-semibold text-primary">{error}</p>}

          <Box title="حالة الطلب">
            {next && (
              <button disabled={busy} onClick={() => save({ status: next })} className="min-h-12 w-full rounded-full bg-primary font-bold text-white hover:bg-primary-hover disabled:opacity-60">
                الخطوة الجاية: {STATUS_LABEL[next]}
              </button>
            )}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  disabled={busy || s === order.status}
                  onClick={() => (s !== "cancelled" || confirm("تلغي الطلب ده؟")) && save({ status: s })}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${s === order.status ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"}`}
                >
                  {STATUS_LABEL[s]}
                </button>
              ))}
            </div>
          </Box>

          <Box title="صورة البوكيه">
            <input ref={photoInput} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
            {order.photo_url && (
              <a href={order.photo_url} target="_blank" rel="noreferrer" className="mb-3 block">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                <img src={order.photo_url} alt="صورة البوكيه" className="max-h-72 w-full rounded-xl bg-tile object-contain" />
              </a>
            )}
            <button disabled={photoBusy} onClick={() => photoInput.current?.click()} className="min-h-11 w-full rounded-full border border-ink px-4 text-sm font-bold disabled:opacity-60">
              {photoBusy ? "جاري الرفع…" : order.photo_url ? "غيّر الصورة" : "ارفع صورة البوكيه"}
            </button>
            <p className="mt-2 text-xs text-mute">الصورة بتظهر للعميل في صفحة تتبّع الطلب، وتقدر تبعتها له من «رسايل واتساب».</p>
          </Box>

          <Box title="رسايل واتساب للعميل">
            <WhatsAppMessages order={order} />
          </Box>

          <Box title="الدفع">
            <p className="flex justify-between"><span>{PAYMENT_LABEL[order.payment_method] ?? order.payment_method}</span><b>{PAY_STATUS_LABEL[order.payment_status] ?? order.payment_status}</b></p>
            {order.payment_method === "instapay" &&
              (order.payment_proof ? (
                <div className="mt-3">
                  <p className="text-sm text-mute">صورة التحويل · اترفعت {order.payment_proof_at ? fmtTime(order.payment_proof_at) : ""}</p>
                  {proofUrl ? (
                    <a href={proofUrl} target="_blank" rel="noreferrer" className="mt-2 block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL */}
                      <img src={proofUrl} alt="صورة التحويل" className="max-h-80 w-full rounded-xl border border-line bg-tile object-contain" />
                    </a>
                  ) : (
                    <p className="mt-2 rounded-xl bg-tile p-6 text-center text-sm text-mute">جاري تحميل الصورة…</p>
                  )}
                  <p className="mt-2 text-xs text-mute">قارن المبلغ ({egp(order.total)}) والتاريخ بتطبيق البنك قبل ما تأكد.</p>
                </div>
              ) : (
                order.payment_status === "pending" && <p className="mt-2 rounded-xl bg-amber-50 p-2.5 text-sm text-amber-900">العميل لسه مارفعش صورة التحويل.</p>
              ))}
            <div className="mt-3 flex gap-2">
              {order.payment_status !== "paid" && (
                <button disabled={busy} onClick={() => save({ payment_status: "paid" })} className="min-h-10 flex-1 rounded-full bg-good px-4 text-sm font-bold text-white disabled:opacity-60">
                  تأكيد إن الفلوس وصلت
                </button>
              )}
              {order.payment_status === "paid" && (
                <>
                  <button disabled={busy} onClick={() => save({ payment_status: "pending" })} className="min-h-10 flex-1 rounded-full border border-line bg-white px-4 text-sm font-semibold">رجّعها لمستني الدفع</button>
                  <button disabled={busy} onClick={() => confirm("اتأكد إنك رجّعت الفلوس للعميل؟") && save({ payment_status: "refunded" })} className="min-h-10 flex-1 rounded-full border border-line bg-white px-4 text-sm font-semibold">الفلوس اترجعت</button>
                </>
              )}
            </div>
          </Box>

          <Box title="التوصيل">
            <p className="font-bold">{fmtDate(order.delivery_date)} · {order.slot?.label_ar}</p>
            <p className="mt-1">{order.area ? `${order.area.city_ar} — ${order.area.name_ar}` : "—"}</p>
            {order.unknown_address ? (
              <p className="mt-2 rounded-xl bg-amber-50 p-2.5 text-sm font-semibold text-amber-900">العميل مايعرفش العنوان: اتصل بالمستلم واسأله.</p>
            ) : (
              <p className="mt-1 text-sm">
                {order.address?.street}
                {order.address?.floor && ` · ${order.address.floor}`}
                {order.address?.landmark && <span className="block text-mute">علامة مميزة: {order.address.landmark}</span>}
              </p>
            )}
            {order.surprise && <p className="mt-2 rounded-xl bg-blush p-2.5 text-sm font-semibold text-primary">مفاجأة: ماتقولش للمستلم عن الطلب قبل التوصيل.</p>}
          </Box>

          <Box title={order.recipient_is_sender ? "العميل (هو المستلم)" : "المستلم"}>
            <Person name={order.recipient_name} phone={order.recipient_phone} />
          </Box>
          {sender && (
            <Box title="المُرسِل">
              <Person name={sender.name ?? "—"} phone={sender.phone ?? ""} />
            </Box>
          )}

          <Box title="المنتجات">
            <ul className="grid gap-4">
              {order.order_items.map((it) => (
                <li key={it.id} className="border-b border-line pb-4 last:border-0 last:pb-0">
                  <p className="flex justify-between gap-3 font-bold">
                    <span>{it.qty} × {it.name_ar}{it.size_slug && ` — ${n(`size:${it.size_slug}`)}`}</span>
                    <span className="shrink-0">{egp(it.unit_price * it.qty)}</span>
                  </p>
                  {it.kind === "custom" && (
                    <div className="mt-1.5 text-sm">
                      <p>{n(`container:${it.details.container}`)}{it.details.paper && ` · ورق ${n(`wrap:${it.details.paper}`)}`}</p>
                      <ul className="mt-1 text-mute">
                        {it.details.flowers?.map((f) => (
                          <li key={`${f.flower}-${f.color}`}>{f.qty} × {n(`flower:${f.flower}`)} {n(`color:${f.flower}:${f.color}`)}</li>
                        ))}
                      </ul>
                      {it.details.note && <p className="mt-1">ملاحظة العميل: {it.details.note}</p>}
                    </div>
                  )}
                  {it.addons.length > 0 && <p className="mt-1 text-sm">إضافات: {it.addons.map((a) => n(`addon:${a}`)).join("، ")}</p>}
                  {it.card && (
                    <div className="mt-2 rounded-xl bg-tile p-3 text-sm">
                      <p className="text-xs text-mute">كارت {n(`card:${it.card.design ?? ""}`)}</p>
                      {it.card.to && <p className="mt-1">إلى: {it.card.to}</p>}
                      {it.card.message && <p className="mt-1 whitespace-pre-line font-semibold">{it.card.message}</p>}
                      <p className="mt-1">{it.card.anon ? "من غير اسم المُرسِل" : it.card.from ? `من: ${it.card.from}` : ""}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid gap-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt>المنتجات</dt><dd>{egp(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>التوصيل</dt><dd>{egp(order.delivery_fee)}</dd></div>
              <div className="flex justify-between text-base font-extrabold"><dt>الإجمالي</dt><dd>{egp(order.total)}</dd></div>
            </dl>
          </Box>

          <Box title="ملاحظات داخلية">
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} placeholder="حاجة تفتكرها عن الطلب ده (مش بتظهر للعميل)" className={`${field} py-2`} />
            <button disabled={busy || note === (order.admin_note ?? "")} onClick={() => save({ admin_note: note.trim() || null })} className="mt-2 min-h-10 rounded-full bg-ink px-5 text-sm font-bold text-white disabled:opacity-40">
              حفظ الملاحظة
            </button>
          </Box>

          <p className="pb-6 text-center text-xs text-mute">اتطلب {fmtTime(order.created_at)} · لغة العميل: {order.lang === "en" ? "إنجليزي" : "عربي"}</p>
        </div>
      </div>
    </dialog>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4">
      <h3 className="mb-2 text-sm font-bold text-mute">{title}</h3>
      {children}
    </section>
  );
}

function Person({ name, phone }: { name: string; phone: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="me-auto font-bold">{name} <span className="block text-sm font-normal text-mute" dir="ltr">{phone}</span></p>
      {phone && (
        <>
          <a href={`tel:${phone}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-ink">اتصال</a>
          <a href={waLink(phone)} target="_blank" rel="noreferrer" className="rounded-full bg-[#1f7a4d] px-4 py-2 text-sm font-semibold text-white">واتساب</a>
        </>
      )}
    </div>
  );
}
