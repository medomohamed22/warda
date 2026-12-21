import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShopGrid from "@/components/ShopGrid";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getFlowerTypes()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/type/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = (await getFlowerTypes()).find((x) => x.slug === slug);
  return { title: t ? `بوكيهات ${t.name_ar}` : "نوع الورد" };
}

export default async function TypePage({ params }: PageProps<"/type/[slug]">) {
  const { slug } = await params;
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  const t = types.find((x) => x.slug === slug);
  if (!t) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5">
      <p className="text-sm text-mute">
        <Link href="/">الرئيسية</Link> / <Link href="/shop">البوكيهات</Link> / {t.name_ar}
      </p>
      <h1 className="mb-6 mt-2 font-display text-4xl font-bold">بوكيهات {t.name_ar}</h1>
      <ShopGrid products={products} occasions={occasions} types={types} fixedType={t.slug} />
    </div>
  );
}
