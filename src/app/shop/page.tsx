import type { Metadata } from "next";
import Link from "next/link";
import ShopGrid from "@/components/ShopGrid";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "كل البوكيهات" };

export default async function Shop() {
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5">
      <p className="text-sm text-mute">
        <Link href="/">الرئيسية</Link> / كل البوكيهات
      </p>
      <h1 className="mb-6 mt-2 font-display text-4xl font-bold">كل البوكيهات</h1>
      <ShopGrid products={products} occasions={occasions} types={types} />
    </div>
  );
}
