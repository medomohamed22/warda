"use client";

import { useEffect, useState } from "react";
import { adminDb } from "@/lib/admin";
import { useAdmin } from "./AdminShell";
import { Toggle } from "./Products";

type Flower = { slug: string; name_ar: string; price_per_stem: number; is_active: boolean; flower_colors: { id: number; name_ar: string; hex: string; in_stock: boolean; sort: number }[] };
type Addon = { slug: string; name_ar: string; price: number; is_active: boolean };
type Area = { id: number; name_ar: string; city_ar: string; fee: number; is_active: boolean };
type Slot = { slug: string; label_ar: string; extra_fee: number };
type Data = { flowers: Flower[]; addons: Addon[]; areas: Area[]; slots: Slot[]; shop: Record<string, string> };

export default function Settings() {
  const { publish } = useAdmin();
  const [d, setD] = useState<Data | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const db = adminDb();
    Promise.all([
      db.from("flowers").select("slug,name_ar,price_per_stem,is_active,flower_colors(id,name_ar,hex,in_stock,sort)").order("sort"),
      db.from("addons").select("slug,name_ar,price,is_active").order("sort"),
      db.from("delivery_areas").select("id,name_ar,city_ar,fee,is_active").order("sort"),
      db.from("delivery_slots").select("slug,label_ar,extra_fee").order("sort"),
      db.from("shop_settings").select("key,value"),
    ]).then(([f, a, ar, s, sh]) =>
      setD({
        flowers: ((f.data as Flower[]) ?? []).map((x) => ({ ...x, flower_colors: [...x.flower_colors].sort((p, q) => p.sort - q.sort) })),
        addons: (a.data as Addon[]) ?? [],
        areas: (ar.data as Area[]) ?? [],
        slots: (s.data as Slot[]) ?? [],
        shop: Object.fromEntries(((sh.data as { key: string; value: string }[]) ?? []).map((r) => [r.key, r.value])),
      }),
    );
  }, []);

  async function save(table: string, key: string, id: string | number, patch: Record<string, unknown>, apply: (d: Data) => Data) {
    const { error } = await adminDb().from(table).update(patch).eq(key, id);
    if (error) {
      setToast("ماتحفظش. جرّب تاني.");
    } else {
      setD((x) => (x ? apply(x) : x));
      setToast((await publish()) ? "اتحفظ وظهر على الموقع." : "اتحفظ، وهيظهر على الموقع خلال ساعة.");
    }
    setTimeout(() => setToast(""), 3000);
  }

  if (!d) return <p className="py-16 text-center text-mute">جاري التحميل…</p>;

  const mapF = (slug: string, fn: (f: Flower) => Flower) => (x: Data) => ({ ...x, flowers: x.flowers.map((f) => (f.slug === slug ? fn(f) : f)) });

  const SHOP_FIELDS = [
    { key: "instapay_address", label: "عنوان InstaPay أو الرقم", hint: "زي name@instapay", ltr: true },
    { key: "instapay_name", label: "اسم الحساب اللي هيظهر للعميل", hint: "", ltr: false },
    { key: "instapay_link", label: "رابط الدفع (اختياري)", hint: "رابط ipn.eg من تطبيق InstaPay", ltr: true },
  ];
  const CONTACT_FIELDS = [
    { key: "whatsapp_number", label: "رقم واتساب المحل", hint: "01xxxxxxxxx — فاضي = زرار واتساب مش هيظهر", ltr: true },
    { key: "contact_email", label: "إيميل التواصل (اختياري)", hint: "بيظهر في صفحة «تواصل معنا»", ltr: true },
    { key: "instagram", label: "إنستجرام (اختياري)", hint: "اسم الحساب من غير @", ltr: true },
  ];

  return (
    <div className="grid gap-6">
      <Section title="بيانات التواصل" hint="بتظهر في صفحة «تواصل معنا»، ورقم واتساب بيظهر كزرار عائم في الموقع.">
        {CONTACT_FIELDS.map((f) => (
          <TextLine
            key={f.key}
            label={f.label}
            hint={f.hint}
            ltr={f.ltr}
            value={d.shop[f.key] ?? ""}
            onSave={(v) => save("shop_settings", "key", f.key, { value: v }, (x) => ({ ...x, shop: { ...x.shop, [f.key]: v } }))}
          />
        ))}
      </Section>

      <Section title="بيانات الدفع بـ InstaPay" hint="دي البيانات اللي العميل بيحوّل عليها بعد ما يأكد الطلب.">
        {SHOP_FIELDS.map((f) => (
          <TextLine
            key={f.key}
            label={f.label}
            hint={f.hint}
            ltr={f.ltr}
            value={d.shop[f.key] ?? ""}
            onSave={(v) => save("shop_settings", "key", f.key, { value: v }, (x) => ({ ...x, shop: { ...x.shop, [f.key]: v } }))}
          />
        ))}
      </Section>

      <Section title="الورد في «اعمل بوكيهك»" hint="سعر الوردة الواحدة، وإيه الألوان المتاحة دلوقتي. اللون اللي مش متاح بيختفي من الصفحة.">
        {d.flowers.map((f) => (
          <div key={f.slug} className={`rounded-2xl bg-white p-4 ${f.is_active ? "" : "opacity-60"}`}>
            <div className="flex flex-wrap items-center gap-3">
              <p className="me-auto font-bold">{f.name_ar}</p>
              <Price value={f.price_per_stem} suffix="للوردة" onSave={(v) => save("flowers", "slug", f.slug, { price_per_stem: v }, mapF(f.slug, (x) => ({ ...x, price_per_stem: v })))} />
              <Toggle on={f.is_active} label="متاح" onChange={(v) => save("flowers", "slug", f.slug, { is_active: v }, mapF(f.slug, (x) => ({ ...x, is_active: v })))} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {f.flower_colors.map((c) => (
                <button
                  key={c.id}
                  role="switch"
                  aria-checked={c.in_stock}
                  onClick={() =>
                    save("flower_colors", "id", c.id, { in_stock: !c.in_stock }, mapF(f.slug, (x) => ({ ...x, flower_colors: x.flower_colors.map((y) => (y.id === c.id ? { ...y, in_stock: !c.in_stock } : y)) })))
                  }
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${c.in_stock ? "border-good" : "border-line text-mute line-through"}`}
                >
                  <span className="size-3.5 rounded-full border border-black/10" style={{ background: c.hex }} />
                  {c.name_ar}
                </button>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section title="الإضافات" hint="الهدايا اللي العميل يقدر يضيفها مع البوكيه.">
        {d.addons.map((a) => (
          <Line key={a.slug} name={a.name_ar} dim={!a.is_active}>
            <Price value={a.price} onSave={(v) => save("addons", "slug", a.slug, { price: v }, (x) => ({ ...x, addons: x.addons.map((y) => (y.slug === a.slug ? { ...y, price: v } : y)) }))} />
            <Toggle on={a.is_active} label="متاح" onChange={(v) => save("addons", "slug", a.slug, { is_active: v }, (x) => ({ ...x, addons: x.addons.map((y) => (y.slug === a.slug ? { ...y, is_active: v } : y)) }))} />
          </Line>
        ))}
      </Section>

      <Section title="مناطق التوصيل" hint="رسوم التوصيل لكل منطقة. المنطقة المقفولة مش بتظهر في صفحة إتمام الطلب.">
        {d.areas.map((a) => (
          <Line key={a.id} name={`${a.city_ar} — ${a.name_ar}`} dim={!a.is_active}>
            <Price value={a.fee} min={0} onSave={(v) => save("delivery_areas", "id", a.id, { fee: v }, (x) => ({ ...x, areas: x.areas.map((y) => (y.id === a.id ? { ...y, fee: v } : y)) }))} />
            <Toggle on={a.is_active} label="بنوصّل" onChange={(v) => save("delivery_areas", "id", a.id, { is_active: v }, (x) => ({ ...x, areas: x.areas.map((y) => (y.id === a.id ? { ...y, is_active: v } : y)) }))} />
          </Line>
        ))}
      </Section>

      <Section title="مواعيد التوصيل" hint="رسوم زيادة على الميعاد ده (صفر = مفيش زيادة).">
        {d.slots.map((s) => (
          <Line key={s.slug} name={s.label_ar}>
            <Price value={s.extra_fee} min={0} onSave={(v) => save("delivery_slots", "slug", s.slug, { extra_fee: v }, (x) => ({ ...x, slots: x.slots.map((y) => (y.slug === s.slug ? { ...y, extra_fee: v } : y)) }))} />
          </Line>
        ))}
      </Section>

      {toast && <p role="status" className="fixed inset-x-0 bottom-5 mx-auto w-fit rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lg">{toast}</p>}
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-extrabold">{title}</h2>
      <p className="mb-3 mt-0.5 text-sm text-mute">{hint}</p>
      <div className="grid gap-2">{children}</div>
    </section>
  );
}

function Line({ name, dim, children }: { name: string; dim?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 ${dim ? "opacity-60" : ""}`}>
      <p className="me-auto font-semibold">{name}</p>
      <div className="ms-auto flex items-center gap-2">{children}</div>
    </div>
  );
}

/** A number box that saves when the value changes and the field loses focus or Enter is pressed. */
function Price({ value, suffix = "ج.م", min = 1, onSave }: { value: number; suffix?: string; min?: number; onSave: (v: number) => void }) {
  const [v, setV] = useState(String(value));
  const commit = () => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < min) return setV(String(value));
    if (n !== value) onSave(n);
  };
  return (
    <label className="flex items-center gap-1.5 text-sm text-mute">
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
        inputMode="numeric"
        dir="ltr"
        className="h-9 w-20 rounded-lg border border-line px-2 text-center text-[15px] font-semibold text-ink outline-none focus:border-primary"
      />
      {suffix}
    </label>
  );
}

function TextLine({ label, hint, ltr, value, onSave }: { label: string; hint: string; ltr: boolean; value: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(value);
  const changed = v.trim() !== value;
  return (
    <div className="rounded-2xl bg-white p-3">
      <label className="grid gap-1.5 text-sm font-semibold">
        {label}
        <span className="flex gap-2">
          <input value={v} onChange={(e) => setV(e.target.value)} dir={ltr ? "ltr" : undefined} placeholder={hint} maxLength={200} className="h-10 min-w-0 flex-1 rounded-lg border border-line px-3 text-[15px] font-normal outline-none focus:border-primary" />
          <button type="button" disabled={!changed} onClick={() => onSave(v.trim())} className="shrink-0 rounded-full bg-ink px-4 text-sm font-bold text-white disabled:opacity-30">حفظ</button>
        </span>
      </label>
    </div>
  );
}
