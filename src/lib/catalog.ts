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
  is_new: boolean;
  height_cm: number | null;
  width_cm: number | null;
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
        "id,slug,name_ar,name_en,description_ar,description_en,image,base_price,stems,badge_ar,badge_en,flower_type,is_new,height_cm,width_cm,product_occasions(occasion_slug),product_images(image,sort)",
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

export type FlowerColor = Named & { slug: string; hex: string; image: string };
export type Flower = Named & { slug: string; price_per_stem: number; colors: FlowerColor[] };
export type Container = Named & { slug: string; image: string; price: number };
export type WrapColor = Named & { slug: string; hex: string };
export type Area = { id: number; name_ar: string; name_en: string | null; city_ar: string; city_en: string | null; fee: number };
export type Slot = { slug: string; label_ar: string; label_en: string | null; extra_fee: number };

export async function getBuildOptions(): Promise<{ flowers: Flower[]; containers: Container[]; wraps: WrapColor[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const c = db();
  const [flowers, containers, wraps] = await Promise.all([
    c
      .from("flowers")
      .select("slug,name_ar,name_en,price_per_stem,sort,flower_colors(slug,name_ar,name_en,hex,image,in_stock,sort)")
      .eq("is_active", true)
      .order("sort"),
    c.from("containers").select("slug,name_ar,name_en,image,price").order("sort"),
    c.from("wrap_colors").select("slug,name_ar,name_en,hex").order("sort"),
  ]);
  type Row = Omit<Flower, "colors"> & { flower_colors: (FlowerColor & { in_stock: boolean; sort: number })[] };
  return {
    flowers: must<Row[]>(flowers).map(({ flower_colors, ...f }) => ({
      ...f,
      colors: flower_colors.filter((x) => x.in_stock).sort((a, b) => a.sort - b.sort).map(({ slug, name_ar, name_en, hex, image }) => ({ slug, name_ar, name_en, hex, image })),
    })),
    containers: must<Container[]>(containers),
    wraps: must<WrapColor[]>(wraps),
  };
}

export async function getDelivery(): Promise<{ areas: Area[]; slots: Slot[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const c = db();
  const [areas, slots] = await Promise.all([
    c.from("delivery_areas").select("id,name_ar,name_en,city_ar,city_en,fee").eq("is_active", true).order("sort"),
    c.from("delivery_slots").select("slug,label_ar,label_en,extra_fee").order("sort"),
  ]);
  return { areas: must<Area[]>(areas), slots: must<Slot[]>(slots) };
}

/** Server-only: sends the order to the place_order database function, which re-prices everything. */
export async function placeOrder(payload: unknown): Promise<{ ok: true; order: OrderResult } | { ok: false; error: string }> {
  const res = await db().rpc("place_order", { payload });
  if (res.error) return { ok: false, error: res.error.message };
  return { ok: true, order: res.data as OrderResult };
}
export type OrderResult = { order_no: string; subtotal: number; delivery_fee: number; total: number; delivery_date: string; slot: string; track_token: string };

export type PaymentInfo = { address: string; name: string; link: string };
export type ContactInfo = { whatsapp: string; email: string; instagram: string };

async function getShopSettings(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const rows = must<{ key: string; value: string }[]>(await db().from("shop_settings").select("key,value"));
  return Object.fromEntries(rows.map((r) => [r.key, r.value.trim()]));
}

export async function getPaymentInfo(): Promise<PaymentInfo> {
  const s = await getShopSettings();
  return { address: s.instapay_address ?? "", name: s.instapay_name ?? "", link: s.instapay_link ?? "" };
}

/** Shop contact details; an empty value means "don't show it". WhatsApp is digits in international form (20…). */
export async function getContactInfo(): Promise<ContactInfo> {
  const s = await getShopSettings();
  const wa = (s.whatsapp_number ?? "").replace(/\D/g, "");
  return { whatsapp: wa.startsWith("0") ? `2${wa}` : wa, email: s.contact_email ?? "", instagram: (s.instagram ?? "").replace(/^@/, "") };
}

export type Tracking = {
  order_no: string;
  status: string;
  delivery_date: string;
  slot_ar: string | null;
  slot_en: string | null;
  area_ar: string | null;
  area_en: string | null;
  payment_method: string;
  payment_status: string;
  has_proof: boolean;
  total: number;
  photo_url: string | null;
  track_token: string;
  items: { name_ar: string; name_en: string; qty: number }[];
};

/** Server-only: an order's public tracking view, by its token or by order number + checkout phone. */
export async function trackOrder(args: { token?: string; orderNo?: string; phone?: string }): Promise<Tracking | null> {
  const res = await db().rpc("track_order", { p_token: args.token ?? null, p_order_no: args.orderNo ?? null, p_phone: args.phone ?? null });
  if (res.error) throw new Error(res.error.message);
  return res.data as Tracking | null;
}

/** Server-only: order lookup for the payment page (order number + checkout phone). */
export async function paymentTarget(orderNo: string, phone: string) {
  const res = await db().rpc("payment_target", { p_order_no: orderNo, p_phone: phone });
  if (res.error) throw new Error(res.error.message);
  return res.data as { order_no: string; total: number; payment_method: string; payment_status: string; status: string; has_proof: boolean } | null;
}

/** Server-only: links an uploaded transfer screenshot to its order. */
export async function attachPaymentProof(orderNo: string, phone: string, path: string) {
  const res = await db().rpc("attach_payment_proof", { p_order_no: orderNo, p_phone: phone, p_path: path });
  if (res.error) return { ok: false as const, error: res.error.message };
  return { ok: true as const, order: res.data as { order_no: string; total: number } };
}
