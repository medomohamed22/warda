import type { Metadata } from "next";
import { El_Messiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const plex = IBM_Plex_Sans_Arabic({ variable: "--font-plex", subsets: ["arabic"], weight: ["400", "500", "600"] });
const messiri = El_Messiri({ variable: "--font-messiri", subsets: ["arabic"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "وردة — ورد وبوكيهات بتوصيل نفس اليوم", template: "%s | وردة" },
  description: "بوكيهات ورد طبيعي متنسّقة بإيد، توصيل نفس اليوم في القاهرة والجيزة.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${plex.variable} ${messiri.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
