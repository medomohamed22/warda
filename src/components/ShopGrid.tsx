"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import type { FlowerType, Occasion, Product } from "@/lib/catalog";
import { num, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

type Props = { lang: Lang; products: Product[]; occasions: Occasion[]; types: FlowerType[]; fixedOccasion?: string; fixedType?: string };

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm transition-colors ${on ? "border-primary bg-primary text-white" : "border-line bg-white hover:border-ink"}`}
    >
      {children}
    </button>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h2 className="mb-2 text-sm font-medium text-mute">{title}</h2>
      {/* chips scroll sideways on phones instead of widening the page */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">{children}</div>
    </div>
  );
}

export default function ShopGrid({ lang, products, occasions, types, fixedOccasion, fixedType }: Props) {
  const t = getDict(lang);
  const [occ, setOcc] = useState(fixedOccasion ?? "");
  const [type, setType] = useState(fixedType ?? "");
  const [price, setPrice] = useState("");
  const [sort, setSort] = useState<"pop" | "low" | "high">("pop");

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

  const dirty = (!fixedOccasion && occ) || (!fixedType && type) || price;
  const clear = () => {
    if (!fixedOccasion) setOcc("");
    if (!fixedType) setType("");
    setPrice("");
  };

  return (
    <div className="grid min-w-0 gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col gap-5 md:sticky md:top-28 md:self-start">
        {!fixedOccasion && (
          <Row title={t.shop.occasion}>
            <Chip on={!occ} onClick={() => setOcc("")}>{t.shop.all}</Chip>
            {occasions.map((o) => (
              <Chip key={o.slug} on={occ === o.slug} onClick={() => setOcc(o.slug)}>{tr(lang, o, "name")}</Chip>
            ))}
          </Row>
        )}
        {!fixedType && (
          <Row title={t.shop.type}>
            <Chip on={!type} onClick={() => setType("")}>{t.shop.all}</Chip>
            {types.map((x) => (
              <Chip key={x.slug} on={type === x.slug} onClick={() => setType(x.slug)}>{tr(lang, x, "name")}</Chip>
            ))}
          </Row>
        )}
        <Row title={t.shop.price}>
          <Chip on={!price} onClick={() => setPrice("")}>{t.shop.all}</Chip>
          {(Object.keys(t.shop.prices) as (keyof typeof t.shop.prices)[]).map((k) => (
            <Chip key={k} on={price === k} onClick={() => setPrice(k)}>{t.shop.prices[k]}</Chip>
          ))}
        </Row>
      </aside>

      <section className="min-w-0" aria-live="polite">
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-mute">{t.shop.count(num(lang, list.length))}</p>
          <label className="flex items-center gap-2 text-sm text-mute">
            <span className="sr-only sm:not-sr-only">{t.shop.sort}</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="min-h-10 rounded-full border border-line bg-white px-3 text-sm text-ink"
            >
              {(Object.keys(t.shop.sorts) as (keyof typeof t.shop.sorts)[]).map((k) => (
                <option key={k} value={k}>{t.shop.sorts[k]}</option>
              ))}
            </select>
          </label>
        </div>
        {list.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
            {list.map((p, i) => (
              <ProductCard key={p.slug} p={p} lang={lang} today={t.deliversToday} newLabel={t.newBadge} priority={i < 2} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-tile p-10 text-center">
            <p className="text-mute">{t.shop.empty}</p>
            {dirty && (
              <button type="button" onClick={clear} className="mt-4 min-h-11 rounded-full bg-primary px-5 text-sm font-medium text-white">
                {t.shop.clear}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
