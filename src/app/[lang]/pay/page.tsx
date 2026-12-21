import type { Metadata } from "next";
import PayLookup from "@/components/PayLookup";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { getPaymentInfo } from "@/lib/catalog";

export async function generateMetadata({ params }: PageProps<"/[lang]/pay">): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ar").pay.pageTitle, robots: { index: false } };
}

export default async function PayPage({ params }: PageProps<"/[lang]/pay">) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang).pay;
  const info = await getPaymentInfo();
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="text-3xl font-bold">{t.pageTitle}</h1>
      <p className="mt-2 text-mute">{t.pageLead}</p>
      <PayLookup lang={lang} info={info} />
    </div>
  );
}
