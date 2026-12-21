import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound } from "next/navigation";
import Crumbs from "@/components/Crumbs";
import ShopGrid from "@/components/ShopGrid";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";
import { isLang, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateStaticParams() {
  return (await getFlowerTypes()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/type/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const l = isLang(lang) ? lang : "ar";
  const x = (await getFlowerTypes()).find((y) => y.slug === slug);
  return x ? pageMeta(l, `/type/${slug}`, { title: getDict(l).shop.forType(tr(l, x, "name")) }) : {};
}

export default async function TypePage({ params }: PageProps<"/[lang]/type/[slug]">) {
  const { slug } = await params;
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  const x = types.find((y) => y.slug === slug);
  if (!x) notFound();
  const name = tr(lang, x, "name");
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <Crumbs items={[[t.crumbs.home, `/${lang}`], [t.crumbs.shop, `/${lang}/shop`], [name, null]]} />
      <h1 className="mb-6 mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t.shop.forType(name)}</h1>
      <ShopGrid lang={lang} products={products} occasions={occasions} types={types} fixedType={x.slug} />
    </div>
  );
}
