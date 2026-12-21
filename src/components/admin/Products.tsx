"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { adminDb, egp, field, uploadPublicImage } from "@/lib/admin";
import { img, isPhoto } from "@/lib/format";
import { shrink } from "@/lib/shrink";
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
  flower_type: string | null;
  is_active: boolean;
  is_new: boolean;
  height_cm: number | null;
  width_cm: number | null;
  sort: number;
  product_images: { image: string; sort: number }[];
  product_occasions: { occasion_slug: string }[];
};
type Option = { slug: string; name_ar: string };

const COLS =
  "id,slug,name_ar,name_en,description_ar,description_en,image,base_price,stems,badge_ar,badge_en,flower_type,is_active,is_new,height_cm,width_cm,sort,product_images(image,sort),product_occasions(occasion_slug)";

export default function Products() {
  const { publish } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [types, setTypes] = useState<Option[]>([]);
  const [occasions, setOccasions] = useState<Option[]>([]);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const { data } = await adminDb().from("products").select(COLS).order("sort");
    setRows((data as Row[]) ?? []);
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const db = adminDb();
    db.from("flower_types").select("slug,name_ar").order("sort").then(({ data }) => setTypes((data as Option[]) ?? []));
    db.from("occasions").select("slug,name_ar").order("sort").then(({ data }) => setOccasions((data as Option[]) ?? []));
    return () => clearTimeout(first);
  }, [load]);

  function say(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function saved() {
    say((await publish()) ? "اتحفظ وظهر على الموقع." : "اتحفظ، وهيظهر على الموقع خلال ساعة.");
  }

  async function toggle(id: string, patch: Partial<Row>) {
    const { error } = await adminDb().from("products").update(patch).eq("id", id);
    if (error) return say("ماتحفظش. جرّب تاني.");
    setRows((list) => list?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? null);
    await saved();
  }

  if (!rows) return <p className="py-16 text-center text-mute">جاري التحميل…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="me-auto text-xl font-extrabold">المنتجات</h1>
        <button onClick={() => setEditing("new")} className="min-h-11 rounded-full bg-primary px-5 font-bold text-white hover:bg-primary-hover">+ منتج جديد</button>
      </div>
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
              <Toggle on={r.is_active} label="ظاهر" onChange={(v) => toggle(r.id, { is_active: v })} />
              <Toggle on={r.is_new} label="جديد" onChange={(v) => toggle(r.id, { is_new: v })} />
              <button onClick={() => setEditing(r)} className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:border-ink">تعديل</button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <ProductForm
          row={editing === "new" ? null : editing}
          rows={rows}
          types={types}
          occasions={occasions}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load();
            await saved();
          }}
        />
      )}
      {toast && <p role="status" className="fixed inset-x-0 bottom-5 z-50 mx-auto w-fit rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lg">{toast}</p>}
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

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

function ProductForm({ row, rows, types, occasions, onClose, onSaved }: { row: Row | null; rows: Row[]; types: Option[]; occasions: Option[]; onClose: () => void; onSaved: () => Promise<void> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [f, setF] = useState({
    name_ar: row?.name_ar ?? "",
    name_en: row?.name_en ?? "",
    description_ar: row?.description_ar ?? "",
    description_en: row?.description_en ?? "",
    base_price: row ? String(row.base_price) : "",
    stems: row ? String(row.stems) : "",
    badge_ar: row?.badge_ar ?? "",
    badge_en: row?.badge_en ?? "",
    height_cm: row?.height_cm ? String(row.height_cm) : "",
    width_cm: row?.width_cm ? String(row.width_cm) : "",
    flower_type: row?.flower_type ?? "",
  });
  const [images, setImages] = useState<string[]>(row ? [row.image, ...[...row.product_images].sort((a, b) => a.sort - b.sort).map((i) => i.image)] : []);
  const [occ, setOcc] = useState<string[]>(row?.product_occasions.map((o) => o.occasion_slug) ?? []);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const int = (v: string) => (v.trim() === "" ? null : Number(v));

  async function addImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])].slice(0, 8);
    e.target.value = "";
    if (!files.length) return;
    setUploading((n) => n + files.length);
    setErr("");
    for (const file of files) {
      const url = file.type.startsWith("image/") ? await uploadPublicImage("product-images", "p", await shrink(file, 1400)) : null;
      if (url) setImages((list) => [...list, url]);
      else setErr("صورة أو أكتر مارفعتش. استخدم JPG أو PNG.");
      setUploading((n) => n - 1);
    }
  }

  const move = (i: number, to: number) => setImages((list) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    next.splice(to, 0, x);
    return next;
  });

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
    if (!images.length) return setErr("ضيف صورة واحدة على الأقل.");
    if (uploading) return setErr("استنى الصور تخلص رفع.");
    setErr("");
    setBusy(true);

    const fields = {
      name_ar: f.name_ar.trim(),
      name_en: f.name_en.trim() || null,
      description_ar: f.description_ar.trim(),
      description_en: f.description_en.trim() || null,
      base_price: price,
      stems,
      badge_ar: f.badge_ar.trim() || null,
      badge_en: f.badge_en.trim() || null,
      flower_type: f.flower_type || null,
      height_cm: h,
      width_cm: w,
      image: images[0],
    };
    const db = adminDb();
    let id = row?.id;
    if (row) {
      const { error } = await db.from("products").update(fields).eq("id", row.id);
      if (error) return fail();
    } else {
      // A readable, unique address for the product page, e.g. /ar/p/white-roses.
      const taken = new Set(rows.map((r) => r.slug));
      let slug = slugify(f.name_en) || `bouquet-${crypto.randomUUID().slice(0, 6)}`;
      while (taken.has(slug)) slug = `${slugify(f.name_en) || "bouquet"}-${crypto.randomUUID().slice(0, 4)}`;
      const sort = Math.min(0, ...rows.map((r) => r.sort)) - 1;
      const { data, error } = await db.from("products").insert({ ...fields, slug, sort, is_active: true, is_new: true }).select("id").single();
      if (error || !data) return fail();
      id = data.id as string;
    }
    // Replace the gallery and occasions with what's in the form.
    const r1 = await db.from("product_images").delete().eq("product_id", id);
    const r2 = images.length > 1 ? await db.from("product_images").insert(images.slice(1).map((image, i) => ({ product_id: id, image, sort: i }))) : { error: null };
    const r3 = await db.from("product_occasions").delete().eq("product_id", id);
    const r4 = occ.length ? await db.from("product_occasions").insert(occ.map((occasion_slug) => ({ product_id: id, occasion_slug }))) : { error: null };
    if (r1.error || r2.error || r3.error || r4.error) return fail();
    await onSaved();
  }

  function fail() {
    setBusy(false);
    setErr("ماتحفظش. راجع البيانات وجرّب تاني.");
  }

  const label = "grid gap-1.5 text-sm font-semibold";
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto max-h-[92dvh] w-[min(44rem,calc(100%-1.5rem))] rounded-3xl p-0 backdrop:bg-ink/40">
      <form onSubmit={submit} className="grid gap-4 p-5">
        <div className="flex items-center">
          <h2 className="text-lg font-extrabold">{row ? `تعديل: ${row.name_ar}` : "منتج جديد"}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="ms-auto grid size-10 place-items-center rounded-full text-2xl hover:bg-tile">×</button>
        </div>

        <section>
          <p className="text-sm font-semibold">الصور <span className="font-normal text-mute">— الأولى هي الصورة الرئيسية</span></p>
          <div className="mt-2 flex flex-wrap gap-2">
            {images.map((im, i) => (
              <div key={im} className={`relative size-24 overflow-hidden rounded-xl bg-tile ${i === 0 ? "ring-2 ring-primary" : ""}`}>
                <Image src={img(im)} alt="" fill sizes="96px" className={isPhoto(im) ? "object-cover" : "object-contain p-1"} />
                <div className="absolute inset-x-1 bottom-1 flex justify-between">
                  {i > 0 ? (
                    <button type="button" onClick={() => move(i, 0)} className="rounded-full bg-white/90 px-2 text-[11px] font-bold">رئيسية</button>
                  ) : (
                    <span className="rounded-full bg-primary px-2 text-[11px] font-bold text-white">رئيسية</span>
                  )}
                  <button type="button" onClick={() => setImages((l) => l.filter((x) => x !== im))} aria-label="شيل الصورة" className="grid size-6 place-items-center rounded-full bg-white/90 text-sm">×</button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => fileInput.current?.click()} className="grid size-24 place-items-center rounded-xl border-2 border-dashed border-line text-sm font-semibold text-mute hover:border-ink">
              {uploading ? "جاري الرفع…" : "+ صورة"}
            </button>
            <input ref={fileInput} type="file" accept="image/*" multiple onChange={addImages} className="hidden" />
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>الاسم بالعربي<input value={f.name_ar} onChange={set("name_ar")} maxLength={60} className={field} /></label>
          <label className={label}>الاسم بالإنجليزي<input value={f.name_en} onChange={set("name_en")} maxLength={60} dir="ltr" className={field} /></label>
          <label className={`${label} sm:col-span-2`}>الوصف بالعربي<textarea value={f.description_ar} onChange={set("description_ar")} rows={2} maxLength={300} className={`${field} py-2`} /></label>
          <label className={`${label} sm:col-span-2`}>الوصف بالإنجليزي<textarea value={f.description_en} onChange={set("description_en")} rows={2} maxLength={300} dir="ltr" className={`${field} py-2`} /></label>
          <label className={label}>السعر (ج.م)<input value={f.base_price} onChange={set("base_price")} inputMode="numeric" dir="ltr" className={field} /></label>
          <label className={label}>عدد الورد<input value={f.stems} onChange={set("stems")} inputMode="numeric" dir="ltr" className={field} /></label>
          <label className={label}>
            نوع الورد
            <select value={f.flower_type} onChange={set("flower_type")} className={field}>
              <option value="">—</option>
              {types.map((t) => <option key={t.slug} value={t.slug}>{t.name_ar}</option>)}
            </select>
          </label>
          <label className={label}>شارة بالعربي (اختياري)<input value={f.badge_ar} onChange={set("badge_ar")} maxLength={20} placeholder="مثلاً: الأكثر طلباً" className={field} /></label>
          <label className={label}>شارة بالإنجليزي<input value={f.badge_en} onChange={set("badge_en")} maxLength={20} dir="ltr" className={field} /></label>
          <span className="hidden sm:block" />
          <label className={label}>الطول (سم)<input value={f.height_cm} onChange={set("height_cm")} inputMode="numeric" dir="ltr" placeholder="فاضي = مايظهرش" className={field} /></label>
          <label className={label}>العرض (سم)<input value={f.width_cm} onChange={set("width_cm")} inputMode="numeric" dir="ltr" placeholder="فاضي = مايظهرش" className={field} /></label>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">المناسبات</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {occasions.map((o) => {
              const on = occ.includes(o.slug);
              return (
                <button
                  key={o.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setOcc((l) => (on ? l.filter((x) => x !== o.slug) : [...l, o.slug]))}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${on ? "border-primary bg-blush text-primary" : "border-line"}`}
                >
                  {on ? "✓ " : ""}{o.name_ar}
                </button>
              );
            })}
          </div>
        </fieldset>

        {err && <p role="alert" className="text-sm font-semibold text-primary">{err}</p>}
        <button disabled={busy || uploading > 0} className="min-h-12 rounded-full bg-primary font-bold text-white hover:bg-primary-hover disabled:opacity-60">
          {busy ? "جاري الحفظ…" : row ? "حفظ" : "أضف المنتج"}
        </button>
        {!row && <p className="-mt-2 text-center text-xs text-mute">المنتج الجديد بيظهر في أول القائمة وعليه علامة «جديد».</p>}
      </form>
    </dialog>
  );
}
