import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";

// Catalog data is public and changes rarely, so every read is cached and tagged "catalog".
// The admin will call revalidateTag("catalog") after edits.

type Named = { name_ar: string; name_en: string | null };
export type Occasion = Named & { slug: string; image: string | null };
export type FlowerType = Named & { slug: string; image: string | null };
export type Product = Named & {
  id: string;
  slug: string;
  description_ar: string;
  description_en: string | null;
  image: string;
  base_price: number;
  stems: number;
  badge_ar: string | null;
  badge_en: string | null;
  flower_type: string | null;
  occasions: string[];
  images: string[];
};
export type Size = Named & { slug: string; multiplier: number };
export type Addon = Named & { slug: string; image: string; price: number };
export type CardDesign = Named & { slug: string; price: number; image: string | null; style: Record<string, unknown> };

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars are missing");
  return createClient(url, key, { auth: { persistSession: false } });
}

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

type ProductRow = Omit<Product, "occasions" | "images"> & {
  product_occasions: { occasion_slug: string }[];
  product_images: { image: string; sort: number }[];
};

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must<ProductRow[]>(
    await db()
      .from("products")
      .select(
        "id,slug,name_ar,name_en,description_ar,description_en,image,base_price,stems,badge_ar,badge_en,flower_type,product_occasions(occasion_slug),product_images(image,sort)",
      )
      .eq("is_active", true)
      .order("sort"),
  );
  return rows.map(({ product_occasions, product_images, ...p }) => ({
    ...p,
    occasions: product_occasions.map((o) => o.occasion_slug),
    images: [...product_images].sort((a, b) => a.sort - b.sort).map((i) => i.image),
  }));
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getOccasions(): Promise<Occasion[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return must<Occasion[]>(await db().from("occasions").select("slug,name_ar,name_en,image").order("sort"));
}

export async function getFlowerTypes(): Promise<FlowerType[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return must<FlowerType[]>(await db().from("flower_types").select("slug,name_ar,name_en,image").order("sort"));
}

export async function getOptions(): Promise<{ sizes: Size[]; addons: Addon[]; cards: CardDesign[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const c = db();
  const [sizes, addons, cards] = await Promise.all([
    c.from("sizes").select("slug,name_ar,name_en,multiplier").order("sort"),
    c.from("addons").select("slug,name_ar,name_en,image,price").eq("is_active", true).order("sort"),
    c.from("card_designs").select("slug,name_ar,name_en,price,image,style").order("sort"),
  ]);
  return {
    sizes: must<Size[]>(sizes).map((s) => ({ ...s, multiplier: Number(s.multiplier) })),
    addons: must<Addon[]>(addons),
    cards: must<CardDesign[]>(cards),
  };
}
