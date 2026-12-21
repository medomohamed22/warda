"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/i18n/config";

export default function LangSwitch({ lang, label, aria }: { lang: Lang; label: string; aria: string }) {
  const path = usePathname() ?? `/${lang}`;
  const other: Lang = lang === "ar" ? "en" : "ar";
  const href = path.replace(/^\/(ar|en)(?=\/|$)/, `/${other}`);
  return (
    <Link
      href={href}
      hrefLang={other}
      lang={other}
      aria-label={aria}
      className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm font-medium hover:border-ink"
    >
      {label}
    </Link>
  );
}
