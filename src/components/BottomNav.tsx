"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { CartCount } from "@/components/CartBadge";

const ICONS = {
  home: <path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" />,
  shop: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="2" />
      <rect x="13" y="4" width="7" height="7" rx="2" />
      <rect x="4" y="13" width="7" height="7" rx="2" />
      <rect x="13" y="13" width="7" height="7" rx="2" />
    </>
  ),
  occasions: <path d="M4 9h16v11H4zM12 9v11M4 13h16M12 9S11 4 8 4s-3 5 4 5zm0 0s1-5 4-5 3 5-4 5z" />,
  cart: (
    <>
      <path d="M5 8h14l-1.2 12H6.2z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
};

// Phones get the main sections under the thumb. Product pages hide it: their order bar takes that spot.
export default function BottomNav({ lang }: { lang: Lang }) {
  const path = usePathname() ?? "";
  if (/^\/(ar|en)\/(p|build|checkout)(\/|$)/.test(path)) return null;
  const t = getDict(lang).bottom;
  const items: [keyof typeof ICONS, string, string][] = [
    ["home", `/${lang}`, t.home],
    ["shop", `/${lang}/shop`, t.shop],
    ["occasions", `/${lang}#occasions`, t.occasions],
    ["cart", `/${lang}/cart`, t.cart],
  ];
  const active = (href: string, k: string) =>
    k === "home" ? path === `/${lang}` : k === "occasions" ? path.includes("/occasion/") : path.startsWith(href);
  return (
    <nav
      aria-label={t.home}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {items.map(([k, href, label]) => {
        const on = active(href, k);
        return (
          <Link
            key={k}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${on ? "font-bold text-primary" : "text-mute"}`}
          >
            <span className="relative">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={on ? 2.2 : 1.8} strokeLinejoin="round" aria-hidden="true">
              {ICONS[k]}
            </svg>
            {k === "cart" && <CartCount lang={lang} className="absolute -end-2.5 -top-1.5" />}
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
