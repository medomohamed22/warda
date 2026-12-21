import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductBuy from "@/components/ProductBuy";
import { getOptions, getProduct, getProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  return p ? { title: p.name_ar, description: p.description_ar } : { title: "بوكيه" };
}

export default async function ProductPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  const [p, all, options] = await Promise.all([getProduct(slug), getProducts(), getOptions()]);
  if (!p) notFound();
  const related = all.filter((x) => x.slug !== p.slug && x.occasions.some((o) => p.occasions.includes(o))).slice(0, 4);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5">
      <p className="text-sm text-mute">
        <Link href="/">الرئيسية</Link> / <Link href="/shop">البوكيهات</Link> / {p.name_ar}
      </p>
      <ProductBuy product={p} options={options} />
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-display text-3xl font-bold">ممكن يعجبك كمان</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.slug} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
