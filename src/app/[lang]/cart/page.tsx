import type { Metadata } from "next";
import CartView from "@/components/CartView";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/cart">): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ar").cart.title, robots: { index: false } };
}

export default async function Cart({ params }: PageProps<"/[lang]/cart">) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang).cart;
  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
      <h1 className="mb-4 text-3xl font-bold">{t.title}</h1>
      <CartView lang={lang} />
    </div>
  );
}
