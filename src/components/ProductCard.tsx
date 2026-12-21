import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/catalog";
import { egp, img, isPhoto } from "@/lib/format";

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  return (
    <Link href={`/p/${p.slug}`} className="group flex flex-col gap-1">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-white">
        {p.badge_ar && (
          <span className="absolute start-3 top-3 z-10 rounded-full bg-rose px-2.5 py-0.5 text-xs font-semibold text-white">{p.badge_ar}</span>
        )}
        <Image
          src={img(p.image)}
          alt={p.name_ar}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`transition-transform duration-500 group-hover:scale-105 ${isPhoto(p.image) ? "object-cover" : "object-contain p-[6%]"}`}
        />
      </div>
      <h3 className="mt-2 font-display text-lg font-semibold">{p.name_ar}</h3>
      <p className="text-sm text-mute">{p.description_ar}</p>
      <div className="flex items-center justify-between">
        <strong>{egp(p.base_price)}</strong>
        <small className="text-[13px] font-semibold text-leaf">يوصل النهارده</small>
      </div>
    </Link>
  );
}
