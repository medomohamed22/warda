import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Fewer generated sizes keeps the Vercel image quota small; photos are already ≤900px.
    deviceSizes: [390, 640, 828, 1080],
    imageSizes: [64, 96, 160, 256],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    // Product and bouquet photos uploaded from the admin panel.
    remotePatterns: [new URL("https://ipsymzuxqazpzjngejxp.supabase.co/storage/v1/object/public/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
