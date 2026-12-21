import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import { getDelivery } from "@/lib/catalog";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/checkout">): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ar").checkout.title, robots: { index: false } };
}

export default async function Checkout({ params }: PageProps<"/[lang]/checkout">) {
  const lang = (await params).lang as Lang;
  const { areas, slots } = await getDelivery();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <h1 className="mb-5 text-3xl font-bold">{getDict(lang).checkout.title}</h1>
      <CheckoutForm lang={lang} areas={areas} slots={slots} />
    </div>
  );
}
