"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { adminDb, egp, field } from "@/lib/admin";
import { img, isPhoto } from "@/lib/format";
import { useAdmin } from "./AdminShell";

type Row = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string | null;
  description_ar: string;
  description_en: string | null;
  image: string;
  base_price: number;
  stems: number;
  badge_ar: string | null;
  badge_en: string | null;
  is_active: boolean;
  is_new: boolean;
  height_cm: number | null;
  width_cm: number | null;
};

const COLS = "id,slug,name_ar,name_en,description_ar,description_en,image,base_price,stems,badge_ar,badge_en,is_active,is_new,height_cm,width_cm";

export default function Products() {
  const { publish } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    adminDb()
      .from("products")
      .select(COLS)
      .order("sort")
      .then(({ data }) => setRows((data as Row[]) ?? []));
  }, []);

  async function save(id: string, patch: Partial<Row>): Promise<boolean> {
    const { error } = await adminDb().from("products").update(patch).eq("id", id);
    if (error) {
      setToast("ماتحفظش. راجع القيم وجرّب تاني.");
      return false;
    }
    setRows((list) => list?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? null);
    const live = await publish();
    setToast(live ? "اتحفظ وظهر على الموقع." : "اتحفظ، وهيظهر على الموقع خلال ساعة.");
    setTimeout(() => setToast(""), 3000);
    return true;
  }

  if (!rows) return <p className="py-16 text-center text-mute">جاري التحميل…</p>;

  return (
    <div>
      <h1 className="text-xl font-extrabold">المنتجات</h1>
      <p className="mt-1 text-sm text-mute">السعر هنا هو سعر المقاس العادي؛ المقاسات التانية بتتحسب منه. المنتج المخفي مايظهرش في الموقع ومحدش يقدر يطلبه.</p>

      <ul className="mt-4 grid gap-2">
        {rows.map((r) => (
          <li key={r.id} className={`flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 ${r.is_active ? "" : "opacity-60"}`}>
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-tile">
              <Image src={img(r.image)} alt="" fill sizes="64px" className={isPhoto(r.image) ? "object-cover" : "object-contain p-1"} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{r.name_ar}</p>
              <p className="text-sm text-mute">{egp(r.base_price)} · {r.stems} وردة</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Toggle on={r.is_active} label="ظاهر" onChange={(v) => save(r.id, { is_active: v })} />
              <Toggle on={r.is_new} label="جديد" onChange={(v) => save(r.id, { is_new: v })} />
              <button onClick={() => setEditing(r)} className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:border-ink">تعديل</button>
            </div>
          </li>
        ))}
      </ul>

      {editing && <EditProduct row={editing} onClose={() => setEditing(null)} onSave={async (patch) => (await save(editing.id, patch)) && setEditing(null)} />}
      {toast && <p role="status" className="fixed inset-x-0 bottom-5 mx-auto w-fit rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lg">{toast}</p>}
    </div>
  );
}

export function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? "border-good bg-good/10 text-good" : "border-line text-mute"}`}
    >
      <span className={`relative h-4 w-7 rounded-full transition ${on ? "bg-good" : "bg-zinc-300"}`}>
        <span className={`absolute top-0.5 size-3 rounded-full bg-white transition-all ${on ? "start-3.5" : "start-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

function EditProduct({ row, onClose, onSave }: { row: Row; onClose: () => void; onSave: (p: Partial<Row>) => Promise<unknown> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [f, setF] = useState({
    name_ar: row.name_ar,
    name_en: row.name_en ?? "",
    description_ar: row.description_ar,
    description_en: row.description_en ?? "",
    base_price: String(row.base_price),
    stems: String(row.stems),
    badge_ar: row.badge_ar ?? "",
    badge_en: row.badge_en ?? "",
    height_cm: row.height_cm ? String(row.height_cm) : "",
    width_cm: row.width_cm ? String(row.width_cm) : "",
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const int = (v: string) => (v.trim() === "" ? null : Number(v));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const price = int(f.base_price);
    const stems = int(f.stems);
    const h = int(f.height_cm);
    const w = int(f.width_cm);
    if (!f.name_ar.trim()) return setErr("اكتب اسم المنتج بالعربي.");
    if (price === null || !Number.isInteger(price) || price <= 0) return setErr("السعر لازم يكون رقم صحيح أكبر من صفر.");
    if (stems === null || !Number.isInteger(stems) || stems <= 0) return setErr("عدد الورد لازم يكون رقم صحيح.");
    if ((h !== null && (!Number.isInteger(h) || h <= 0)) || (w !== null && (!Number.isInteger(w) || w <= 0))) return setErr("المقاسات لازم تكون أرقام صحيحة بالسنتيمتر، أو سيبها فاضية.");
    setErr("");
    setBusy(true);
    await onSave({
      name_ar: f.name_ar.trim(),
      name_en: f.name_en.trim() || null,
      description_ar: f.description_ar.trim(),
      description_en: f.description_en.trim() || null,
      base_price: price,
      stems,
      badge_ar: f.badge_ar.trim() || null,
      badge_en: f.badge_en.trim() || null,
      height_cm: h,
      width_cm: w,
    });
    setBusy(false);
  }

  const label = "grid gap-1.5 text-sm font-semibold";
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(40rem,calc(100%-1.5rem))] rounded-3xl p-0 backdrop:bg-ink/40">
      <form onSubmit={submit} className="grid gap-4 p-5">
        <div className="flex items-center">
          <h2 className="text-lg font-extrabold">تعديل: {row.name_ar}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="ms-auto grid size-10 place-items-center rounded-full text-2xl hover:bg-tile">×</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>الاسم بالعربي<input value={f.name_ar} onChange={set("name_ar")} maxLength={60} className={field} /></label>
          <label className={label}>الاسم بالإنجليزي<input value={f.name_en} onChange={set("name_en")} maxLength={60} dir="ltr" className={field} /></label>
          <label className={`${label} sm:col-span-2`}>الوصف بالعربي<textarea value={f.description_ar} onChange={set("description_ar")} rows={2} maxLength={300} className={`${field} py-2`} /></label>
          <label className={`${label} sm:col-span-2`}>الوصف بالإنجليزي<textarea value={f.description_en} onChange={set("description_en")} rows={2} maxLength={300} dir="ltr" className={`${field} py-2`} /></label>
          <label className={label}>السعر (ج.م)<input value={f.base_price} onChange={set("base_price")} inputMode="numeric" dir="ltr" className={field} /></label>
          <label className={label}>عدد الورد<input value={f.stems} onChange={set("stems")} inputMode="numeric" dir="ltr" className={field} /></label>
          <label className={label}>شارة بالعربي (اختياري)<input value={f.badge_ar} onChange={set("badge_ar")} maxLength={20} placeholder="مثلاً: الأكثر طلباً" className={field} /></label>
          <label className={label}>شارة بالإنجليزي<input value={f.badge_en} onChange={set("badge_en")} maxLength={20} dir="ltr" className={field} /></label>
          <label className={label}>الطول (سم)<input value={f.height_cm} onChange={set("height_cm")} inputMode="numeric" dir="ltr" placeholder="فاضي = مايظهرش" className={field} /></label>
          <label className={label}>العرض (سم)<input value={f.width_cm} onChange={set("width_cm")} inputMode="numeric" dir="ltr" placeholder="فاضي = مايظهرش" className={field} /></label>
        </div>
        {err && <p role="alert" className="text-sm font-semibold text-primary">{err}</p>}
        <button disabled={busy} className="min-h-12 rounded-full bg-primary font-bold text-white hover:bg-primary-hover disabled:opacity-60">{busy ? "جاري الحفظ…" : "حفظ"}</button>
      </form>
    </dialog>
  );
}
