import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Crumbs from "@/components/Crumbs";
import ShopGrid from "@/components/ShopGrid";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/shop">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return pageMeta(l, "/shop", { title: getDict(l).shop.title });
}

export default async function Shop({ params }: PageProps<"/[lang]/shop">) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <Crumbs items={[[t.crumbs.home, `/${lang}`], [t.shop.title, null]]} />
      <h1 className="mb-6 mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t.shop.title}</h1>
      <ShopGrid lang={lang} products={products} occasions={occasions} types={types} />
    </div>
  );
}
