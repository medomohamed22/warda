import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/catalog";
import { img, isPhoto } from "@/lib/format";
import { money, tr, type Lang } from "@/i18n/config";

export default function ProductCard({ p, lang, today, newLabel, priority = false }: { p: Product; lang: Lang; today: string; newLabel?: string; priority?: boolean }) {
  const badge = tr(lang, p, "badge") || (p.is_new && newLabel ? newLabel : "");
  return (
    <Link href={`/${lang}/p/${p.slug}`} className="group flex min-w-0 flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-tile">
        {badge && (
          <span className="absolute start-3 top-3 z-10 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-primary shadow-sm">{badge}</span>
        )}
        <Image
          src={img(p.image)}
          alt={tr(lang, p, "name")}
          fill
          priority={priority}
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 270px"
          className={`transition-transform duration-500 ease-out group-hover:scale-[1.03] ${isPhoto(p.image) ? "object-cover" : "object-contain p-[7%]"}`}
        />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <h3 className="truncate text-[15px] font-medium sm:text-base">{tr(lang, p, "name")}</h3>
        <span className="shrink-0 text-[15px] font-semibold sm:text-base">{money(lang, p.base_price)}</span>
      </div>
      <p className="mt-0.5 line-clamp-1 text-[13px] text-mute sm:text-sm">{tr(lang, p, "description")}</p>
      <p className="mt-1 text-xs font-semibold text-good">{today}</p>
    </Link>
  );
}
