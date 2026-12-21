import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Cairo } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";
import { getDict } from "@/i18n/dict";
import { getContactInfo } from "@/lib/catalog";
import { LOCALES, dirOf, isLang } from "@/i18n/config";
import "../globals.css";

const cairo = Cairo({ variable: "--font-cairo", subsets: ["arabic", "latin"], display: "swap" });

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const ar = lang === "ar";
  return {
    title: ar ? { default: "وردة — ورد بتوصيل نفس اليوم", template: "%s | وردة" } : { default: "Warda — same-day flower delivery", template: "%s | Warda" },
    description: ar
      ? "بوكيهات ورد طبيعي متنسّقة بإيد، توصيل نفس اليوم في القاهرة والجيزة."
      : "Hand-tied fresh bouquets with same-day delivery in Cairo and Giza.",
    alternates: { languages: { ar: "/ar", en: "/en" } },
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
