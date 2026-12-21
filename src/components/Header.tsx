import Link from "next/link";
import LangSwitch from "@/components/LangSwitch";
import CartBadge from "@/components/CartBadge";
import CityPicker from "@/components/CityPicker";
import { getOccasions } from "@/lib/catalog";
import { tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export default async function Header({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const occasions = await getOccasions();
  const links: [string, string][] = [
    [`/${lang}/shop`, t.nav.shop],
    [`/${lang}/build`, t.nav.build],
    ...occasions.slice(0, 4).map((o): [string, string] => [`/${lang}/occasion/${o.slug}`, tr(lang, o, "name")]),
  ];
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="bg-primary text-[13px] text-white sm:text-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          <CityPicker labels={t.city} />
          <p className="truncate font-semibold">{t.strip}</p>
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={`/${lang}`} className="text-[1.9rem] font-extrabold leading-none tracking-tight text-primary" aria-label={t.nav.home}>
          {t.brand}
        </Link>
        <nav aria-label={t.nav.occasions} className="hidden items-center gap-1 lg:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3 py-2 text-[15px] text-mute hover:bg-tile hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch lang={lang} label={t.switchTo} aria={t.switchLabel} />
          <CartBadge lang={lang} label={t.nav.cart} />
        </div>
      </div>
      <nav aria-label={t.nav.occasions} className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-3 pb-2 lg:hidden">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="shrink-0 rounded-full px-3 py-1.5 text-sm text-mute hover:bg-tile hover:text-ink">
            {label}
          </Link>
        ))}
      </nav>
      <div className="hidden border-b border-line lg:block" />
    </header>
  );
}
