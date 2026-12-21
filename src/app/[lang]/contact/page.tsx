import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { getContactInfo } from "@/lib/catalog";

const TEXT = {
  ar: {
    intro: "أسرع طريقة توصلنا بيها هي واتساب. ابعت رقم طلبك لو سؤالك عن طلب.",
    whatsapp: "واتساب",
    email: "الإيميل",
    instagram: "إنستجرام",
    soon: "بيانات التواصل هتتضاف قريب. لحد ده تقدر تتابع طلبك أو تدفعه من هنا:",
    hello: "أهلاً وردة، عندي سؤال",
  },
  en: {
    intro: "WhatsApp is the fastest way to reach us. Include your order number if it's about an order.",
    whatsapp: "WhatsApp",
    email: "Email",
    instagram: "Instagram",
    soon: "Contact details are coming soon. Meanwhile you can track or pay for your order here:",
    hello: "Hi Warda, I have a question",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return pageMeta(l, "/contact", { title: getDict(l).pages.contact, description: TEXT[l].intro });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const lang = (await params).lang as Lang;
  const t = TEXT[lang] ?? TEXT.ar;
  const d = getDict(lang);
  const c = await getContactInfo();
  const any = c.whatsapp || c.email || c.instagram;
  const card = "flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-line px-5 hover:border-ink";
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">{d.pages.contact}</h1>
      <p className="mt-3 text-lg leading-8 text-mute">{t.intro}</p>
      <div className="mt-8 grid gap-3">
        {c.whatsapp && (
          <a href={`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(t.hello)}`} target="_blank" rel="noreferrer" className={`${card} border-[#1f7a4d] bg-[#1f7a4d] text-white hover:border-[#1f7a4d]`}>
            <b>{t.whatsapp}</b>
            <span dir="ltr">+{c.whatsapp}</span>
          </a>
        )}
        {c.email && (
          <a href={`mailto:${c.email}`} className={card}>
            <b>{t.email}</b>
            <span dir="ltr" className="truncate">{c.email}</span>
          </a>
        )}
        {c.instagram && (
          <a href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noreferrer" className={card}>
            <b>{t.instagram}</b>
            <span dir="ltr">@{c.instagram}</span>
          </a>
        )}
        {!any && <p className="leading-7">{t.soon}</p>}
        <div className="mt-2 flex flex-wrap gap-3">
          <Link href={`/${lang}/track`} className="inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-bold text-white">{d.track.title}</Link>
          <Link href={`/${lang}/pay`} className="inline-flex min-h-12 items-center rounded-full border border-line px-6 font-semibold">{d.pay.pageTitle}</Link>
        </div>
      </div>
    </article>
  );
}
