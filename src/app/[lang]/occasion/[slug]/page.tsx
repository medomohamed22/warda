import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import Crumbs from "@/components/Crumbs";
import ShopGrid from "@/components/ShopGrid";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";
import { isLang, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateStaticParams() {
  return (await getOccasions()).map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/occasion/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const l = isLang(lang) ? lang : "ar";
  const o = (await getOccasions()).find((x) => x.slug === slug);
  return o ? pageMeta(l, `/occasion/${slug}`, { title: getDict(l).shop.forOccasion(tr(l, o, "name")) }) : {};
}

export default async function OccasionPage({ params }: PageProps<"/[lang]/occasion/[slug]">) {
  const { slug } = await params;
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  const o = occasions.find((x) => x.slug === slug);
  if (!o) notFound();
  const name = tr(lang, o, "name");
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <Crumbs items={[[t.crumbs.home, `/${lang}`], [t.crumbs.shop, `/${lang}/shop`], [name, null]]} />
      <h1 className="mb-6 mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t.shop.forOccasion(name)}</h1>
      <ShopGrid lang={lang} products={products} occasions={occasions} types={types} fixedOccasion={o.slug} />
    </div>
  );
}
