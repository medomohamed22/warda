"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { num, type Lang } from "@/i18n/config";

export function CartCount({ lang, className = "" }: { lang: Lang; className?: string }) {
  const { count } = useCart();
  if (!count) return null;
  return (
    <span className={`grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold leading-5 text-white ${className}`}>
      {num(lang, count)}
    </span>
  );
}

export default function CartBadge({ lang, label }: { lang: Lang; label: string }) {
  return (
    <Link href={`/${lang}/cart`} aria-label={label} className="relative hidden size-10 place-items-center rounded-full border border-line hover:border-ink md:grid">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M5 8h14l-1.2 12H6.2z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      <CartCount lang={lang} className="absolute -end-1.5 -top-1.5" />
    </Link>
  );
}
