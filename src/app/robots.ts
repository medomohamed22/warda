import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or per-customer pages: admin, cart, checkout and order pages.
      disallow: ["/admin", "/ar/cart", "/en/cart", "/ar/checkout", "/en/checkout", "/ar/order-placed", "/en/order-placed", "/ar/pay", "/en/pay", "/ar/track", "/en/track"],
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
