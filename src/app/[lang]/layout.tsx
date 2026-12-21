import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Cairo } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";
import { getDict } from "@/i18n/dict";
import { getContactInfo } from "@/lib/catalog";
import { SITE } from "@/lib/seo";
import { LOCALES, dirOf, isLang } from "@/i18n/config";
import "../globals.css";

const cairo = Cairo({ variable: "--font-cairo", subsets: ["arabic", "latin"], display: "swap" });

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  const ar = l === "ar";
  const description = ar
    ? "بوكيهات ورد طبيعي متنسّقة بإيد، توصيل نفس اليوم في القاهرة والجيزة، وصورة البوكيه قبل ما يخرج."
    : "Hand-tied fresh bouquets with same-day delivery in Cairo and Giza, and a photo before it leaves.";
  return {
    metadataBase: new URL(SITE),
    title: ar ? { default: "وردة — ورد بتوصيل نفس اليوم", template: "%s | وردة" } : { default: "Warda — same-day flower delivery", template: "%s | Warda" },
    description,
    applicationName: ar ? "وردة" : "Warda",
    // Defaults for every page; pages set their own canonical URL and title through pageMeta().
    openGraph: { siteName: ar ? "وردة" : "Warda", locale: ar ? "ar_EG" : "en_US", images: [{ url: `/og/site-${l}.jpg`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", images: [`/og/site-${l}.jpg`] },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#9e2a4a" };

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const contact = await getContactInfo();
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${cairo.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Header lang={lang} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} />
        <BottomNav lang={lang} />
        <WhatsAppFab number={contact.whatsapp} label={getDict(lang).pages.whatsapp} text={lang === "ar" ? "أهلاً وردة 🌹" : "Hi Warda 🌹"} />
      </body>
    </html>
  );
}
