"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import type { FlowerType, Occasion, Product } from "@/lib/catalog";

const PRICES = [
  ["", "الكل"],
  ["lt1000", "أقل من ١٠٠٠"],
  ["mid", "١٠٠٠ – ١٥٠٠"],
  ["gt1500", "أكتر من ١٥٠٠"],
] as const;

type Props = { products: Product[]; occasions: Occasion[]; types: FlowerType[]; fixedOccasion?: string; fixedType?: string };

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-10 shrink-0 rounded-full border px-3.5 text-sm ${on ? "border-ink bg-ink text-white" : "border-line bg-white"}`}
    >
      {children}
    </button>
  );
}

export default function ShopGrid({ products, occasions, types, fixedOccasion, fixedType }: Props) {
  const [occ, setOcc] = useState(fixedOccasion ?? "");
  const [type, setType] = useState(fixedType ?? "");
  const [price, setPrice] = useState("");
  const [sort, setSort] = useState("pop");


  const list = useMemo(() => {
    const out = products.filter(
      (p) =>
        (!occ || p.occasions.includes(occ)) &&
        (!type || p.flower_type === type) &&
        (!price || (price === "lt1000" ? p.base_price < 1000 : price === "gt1500" ? p.base_price > 1500 : p.base_price >= 1000 && p.base_price <= 1500)),
    );
    if (sort === "low") out.sort((a, b) => a.base_price - b.base_price);
    if (sort === "high") out.sort((a, b) => b.base_price - a.base_price);
    return out;
  }, [products, occ, type, price, sort]);

  return (
    <div className="grid gap-8 md:grid-cols-[230px_minmax(0,1fr)]">
      <aside aria-label="الفلاتر" className="flex flex-col gap-4 md:sticky md:top-32 md:self-start">
        {!fixedOccasion && (
          <div>
            <h3 className="mb-2 font-display font-semibold">المناسبة</h3>
            <div className="flex gap-2 overflow-x-auto md:flex-wrap">
              <Chip on={!occ} onClick={() => setOcc("")}>الكل</Chip>
              {occasions.map((o) => (
                <Chip key={o.slug} on={occ === o.slug} onClick={() => setOcc(o.slug)}>{o.name_ar}</Chip>
              ))}
            </div>
          </div>
        )}
        <div>
          <h3 className="mb-2 font-display font-semibold">نوع الورد</h3>
          <div className="flex gap-2 overflow-x-auto md:flex-wrap">
            <Chip on={!type} onClick={() => setType("")}>الكل</Chip>
            {types.map((t) => (
              <Chip key={t.slug} on={type === t.slug} onClick={() => setType(t.slug)}>{t.name_ar}</Chip>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-2 font-display font-semibold">السعر</h3>
          <div className="flex gap-2 overflow-x-auto md:flex-wrap">
            {PRICES.map(([v, n]) => (
              <Chip key={v} on={price === v} onClick={() => setPrice(v)}>{n}</Chip>
            ))}
          </div>
        </div>
      </aside>
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-mute">{list.length.toLocaleString("ar-EG")} بوكيه</p>
          <label className="flex items-center gap-2 text-mute">
            ترتيب
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-11 rounded-xl border border-line bg-white px-3 text-ink">
              <option value="pop">الأكثر طلباً</option>
              <option value="low">السعر: من الأقل</option>
              <option value="high">السعر: من الأعلى</option>
            </select>
          </label>
        </div>
        {list.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-3">
            {list.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-soft p-10 text-center text-mute">مفيش بوكيهات بالفلاتر دي.</p>
        )}
      </div>
    </div>
  );
}
