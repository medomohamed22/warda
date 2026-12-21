import type { MetadataRoute } from "next";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";
import { SITE } from "@/lib/seo";

// Every public page in both languages, with hreflang alternates so Google pairs /ar and /en.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  const paths: { path: string; priority: number; images?: string[] }[] = [
    { path: "", priority: 1 },
    { path: "/shop", priority: 0.9 },
    { path: "/build", priority: 0.8 },
    ...occasions.map((o) => ({ path: `/occasion/${o.slug}`, priority: 0.8 })),
    ...types.map((t) => ({ path: `/type/${t.slug}`, priority: 0.7 })),
    ...products.map((p) => ({
      path: `/p/${p.slug}`,
      priority: 0.8,
      images: [p.image, ...p.images].map((i) => (i.startsWith("https://") ? i : `${SITE}/images/${i}.webp`)),
    })),
    ...["/delivery", "/about", "/contact", "/returns", "/terms", "/privacy"].map((path) => ({ path, priority: 0.4 })),
  ];
  return paths.flatMap(({ path, priority, images }) =>
    (["ar", "en"] as const).map((lang) => ({
      url: `${SITE}/${lang}${path}`,
      changeFrequency: "weekly" as const,
      priority,
      alternates: { languages: { ar: `${SITE}/ar${path}`, en: `${SITE}/en${path}` } },
      ...(images ? { images } : {}),
    })),
  );
}
