import type { Metadata } from "next";
import Link from "next/link";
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
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-blush text-primary">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M5 8h14l-1.2 12H6.2z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      </div>
      <h1 className="mt-5 text-3xl font-bold">{t.title}</h1>
      <p className="mt-2 font-semibold">{t.empty}</p>
      <p className="mt-1 text-mute">{t.soon}</p>
      <Link href={`/${lang}/shop`} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-white hover:bg-primary-hover">
        {t.cta}
      </Link>
    </div>
  );
}
