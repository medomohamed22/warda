import Link from "next/link";
import type { Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export default function Footer({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <footer className="mt-20 bg-ink pb-20 text-sm text-white/75 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-3xl font-extrabold text-white">{t.brand}</p>
          <p className="mt-3 max-w-xs leading-7">{t.footer.about}</p>
        </div>
        <div className="flex flex-col gap-2">
          <b className="font-medium text-white">{t.footer.shop}</b>
          <Link href={`/${lang}/shop`} className="hover:text-white">{t.nav.shop}</Link>
          <Link href={`/${lang}/occasion/love`} className="hover:text-white">{t.hero.cta2}</Link>
          <Link href={`/${lang}/pay`} className="hover:text-white">{t.pay.pageTitle}</Link>
        </div>
        <div className="flex flex-col gap-2">
          <b className="font-medium text-white">{t.footer.help}</b>
          <span>{t.footer.areas}</span>
          <span>{t.footer.returns}</span>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/55">{t.footer.note}</p>
    </footer>
  );
}
