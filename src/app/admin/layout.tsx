import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import AdminShell from "@/components/admin/AdminShell";
import "../globals.css";

const cairo = Cairo({ variable: "--font-cairo", subsets: ["arabic", "latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "لوحة التحكم | وردة", template: "%s | لوحة التحكم" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2a1e22" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} antialiased`}>
      <body className="min-h-dvh bg-tile">
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
