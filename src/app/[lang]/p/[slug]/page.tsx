import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Crumbs from "@/components/Crumbs";
import ProductCard from "@/components/ProductCard";
import ProductBuy from "@/components/ProductBuy";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getOptions, getProduct, getProducts } from "@/lib/catalog";
import { isLang, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/p/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const l = isLang(lang) ? lang : "ar";
  const p = await getProduct(slug);
  return p ? { title: tr(l, p, "name"), description: tr(l, p, "description"), openGraph: { images: [`/images/${p.image}.webp`] } } : {};
}

export default async function ProductPage({ params }: PageProps<"/[lang]/p/[slug]">) {
  const { slug } = await params;
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const [p, all, options] = await Promise.all([getProduct(slug), getProducts(), getOptions()]);
  if (!p) notFound();
  const related = all.filter((x) => x.slug !== p.slug && x.occasions.some((o) => p.occasions.includes(o))).slice(0, 4);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
      <Crumbs items={[[t.crumbs.home, `/${lang}`], [t.crumbs.shop, `/${lang}/shop`], [tr(lang, p, "name"), null]]} />
      <ProductBuy lang={lang} product={p} options={options} />
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl">{t.product.related}</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.slug} p={r} lang={lang} today={t.deliversToday} newLabel={t.newBadge} />
            ))}
          </div>
        </section>
      )}
      <RecentlyViewed lang={lang} current={p.slug} products={all} />
    </div>
  );
}
