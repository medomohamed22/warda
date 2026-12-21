"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The admin panel talks to Supabase straight from the browser with the signed-in user's session.
// Row Level Security only lets users whose app_metadata.role is "admin" read orders or change the catalog.
let client: SupabaseClient | null = null;
export function adminDb(): SupabaseClient {
  client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "warda-admin-auth" },
  });
  return client;
}

export const STATUSES = ["new", "confirmed", "preparing", "photo_sent", "out_for_delivery", "delivered", "cancelled"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  new: "جديد",
  confirmed: "اتأكد",
  preparing: "بيتجهز",
  photo_sent: "اتبعتت الصورة",
  out_for_delivery: "خرج للتوصيل",
  delivered: "اتسلّم",
  cancelled: "ملغي",
};

export const STATUS_STYLE: Record<Status, string> = {
  new: "bg-primary text-white",
  confirmed: "bg-blush text-primary",
  preparing: "bg-amber-100 text-amber-900",
  photo_sent: "bg-sky-100 text-sky-900",
  out_for_delivery: "bg-indigo-100 text-indigo-900",
  delivered: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-zinc-200 text-zinc-600",
};

export const PAYMENT_LABEL: Record<string, string> = {
  instapay: "إنستاباي",
  cod: "كاش عند الاستلام",
  card: "فيزا / ماستركارد",
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  wallet: "محفظة موبايل",
};

export const PAY_STATUS_LABEL: Record<string, string> = { pending: "مستني الدفع", paid: "اتدفع", refunded: "اترجع" };

export const egp = (n: number) => `${n.toLocaleString("ar-EG")} ج.م`;

/** Egyptian mobile 01xxxxxxxxx → international form for WhatsApp links. */
export const waLink = (phone: string) => `https://wa.me/2${phone}`;

export function cairoToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

export function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat("ar-EG", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

export function fmtTime(ts: string): string {
  return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Cairo" }).format(new Date(ts));
}

export const field =
  "min-h-11 w-full rounded-xl border border-line bg-white px-3 text-[15px] outline-none transition focus:border-primary focus:ring-2 focus:ring-ring";

/** Uploads an image (already shrunk) to a public bucket and returns its public URL. */
export async function uploadPublicImage(bucket: "bouquet-photos" | "product-images", folder: string, blob: Blob): Promise<string | null> {
  const db = adminDb();
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await db.storage.from(bucket).upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false });
  if (error) return null;
  return db.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
