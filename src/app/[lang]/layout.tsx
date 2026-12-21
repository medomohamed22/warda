import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Aref_Ruqaa, Readex_Pro } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LOCALES, dirOf, isLang } from "@/i18n/config";
import "../globals.css";

const readex = Readex_Pro({ variable: "--font-readex", subsets: ["arabic", "latin"], display: "swap" });
const ruqaa = Aref_Ruqaa({ variable: "--font-ruqaa", subsets: ["arabic", "latin"], weight: ["700"], display: "swap", preload: false });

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

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#123a2c" };

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${readex.variable} ${ruqaa.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Header lang={lang} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
