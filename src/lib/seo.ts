import type { Metadata } from "next";
import type { Lang } from "@/i18n/config";

/** The production address (Vercel sets this); used for absolute links in sitemaps and share cards. */
export const SITE = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "warda-medo7.vercel.app"}`;

/** Share picture for a product: uploaded photos are used as is, built-in ones have a prepared 1200×630 card. */
export const ogImage = (image: string) => (image.startsWith("https://") ? image : `/og/${image}.jpg`);

type Opts = { title?: string; absoluteTitle?: string; description?: string; image?: string; type?: "website" | "article" };

/**
 * Metadata for a page that exists in both languages at /ar{path} and /en{path}:
 * canonical URL, hreflang alternates, and a share card (Open Graph + X).
 */
export function pageMeta(lang: Lang, path: string, o: Opts = {}): Metadata {
  const url = `/${lang}${path}`;
  const image = o.image ?? `/og/site-${lang}.jpg`;
  const shareTitle = o.absoluteTitle ?? o.title;
  return {
    ...(o.absoluteTitle ? { title: { absolute: o.absoluteTitle } } : o.title ? { title: o.title } : {}),
    ...(o.description ? { description: o.description } : {}),
    alternates: { canonical: url, languages: { ar: `/ar${path}`, en: `/en${path}`, "x-default": `/ar${path}` } },
    openGraph: {
      type: o.type ?? "website",
      url,
      siteName: lang === "ar" ? "وردة" : "Warda",
      locale: lang === "ar" ? "ar_EG" : "en_US",
      alternateLocale: lang === "ar" ? "en_US" : "ar_EG",
      ...(shareTitle ? { title: shareTitle } : {}),
      ...(o.description ? { description: o.description } : {}),
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}
