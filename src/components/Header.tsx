import Link from "next/link";
import LangSwitch from "@/components/LangSwitch";
import { getOccasions } from "@/lib/catalog";
import { tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export default async function Header({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const occasions = await getOccasions();
  const links: [string, string][] = [
    [`/${lang}/shop`, t.nav.shop],
    ...occasions.slice(0, 5).map((o): [string, string] => [`/${lang}/occasion/${o.slug}`, tr(lang, o, "name")]),
  ];
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <p className="bg-nile px-4 py-1.5 text-center text-[13px] text-white/85 sm:text-sm">{t.strip}</p>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={`/${lang}`} className={`font-script leading-none text-nile ${lang === "ar" ? "text-[2.6rem]" : "text-[2rem]"}`} aria-label={t.nav.home}>
          {t.brand}
        </Link>
        <nav aria-label={t.nav.occasions} className="hidden items-center gap-1 lg:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-2 text-[15px] text-mute hover:bg-stone hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <LangSwitch lang={lang} label={t.switchTo} aria={t.switchLabel} />
      </div>
      <nav aria-label={t.nav.occasions} className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-3 pb-2 lg:hidden">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="shrink-0 rounded-full px-3 py-1.5 text-sm text-mute hover:bg-stone hover:text-ink">
            {label}
          </Link>
        ))}
      </nav>
      <div className="hidden border-b border-line lg:block" />
    </header>
  );
}
