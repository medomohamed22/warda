import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShopGrid from "@/components/ShopGrid";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getOccasions()).map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: PageProps<"/occasion/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const o = (await getOccasions()).find((x) => x.slug === slug);
  return { title: o ? `ورد ${o.name_ar}` : "مناسبة" };
}

export default async function OccasionPage({ params }: PageProps<"/occasion/[slug]">) {
  const { slug } = await params;
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  const o = occasions.find((x) => x.slug === slug);
  if (!o) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5">
      <p className="text-sm text-mute">
        <Link href="/">الرئيسية</Link> / <Link href="/shop">البوكيهات</Link> / {o.name_ar}
      </p>
      <h1 className="mb-6 mt-2 font-display text-4xl font-bold">ورد {o.name_ar}</h1>
      <ShopGrid products={products} occasions={occasions} types={types} fixedOccasion={o.slug} />
    </div>
  );
}
