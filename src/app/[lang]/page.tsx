import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import HeroCarousel from "@/components/HeroCarousel";
import ProductCard from "@/components/ProductCard";
import Rail from "@/components/Rail";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";
import { img, isPhoto } from "@/lib/format";
import { isLang, num, tr, type Lang } from "@/i18n/config";
import { pageMeta } from "@/lib/seo";
import { getDict } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return l === "ar"
    ? pageMeta(l, "", { absoluteTitle: "وردة — ورد بتوصيل نفس اليوم في القاهرة والجيزة", description: "بوكيهات ورد طبيعي متنسّقة بإيد، توصيل نفس اليوم في القاهرة والجيزة، وصورة البوكيه قبل ما يخرج." })
    : pageMeta(l, "", { absoluteTitle: "Warda — same-day flower delivery in Cairo & Giza", description: "Hand-tied fresh bouquets with same-day delivery in Cairo and Giza, and a photo before it leaves." });
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);

  return (
    <>
      <HeroCarousel lang={lang} />

      <section id="occasions" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-12 sm:px-6">
        <h2 className="mb-5 text-xl font-bold sm:text-2xl">{t.momentsTitle}</h2>
        <Rail label={t.momentsTitle} prev={t.prev} next={t.next} itemClass="w-[40vw] sm:w-[23%] lg:w-[18.5%]">
          {occasions.map((o) => (
            <Link key={o.slug} href={`/${lang}/occasion/${o.slug}`} className="group block">
              <span className="relative block aspect-[3/4] overflow-hidden rounded-[20px] bg-tile">
                {o.image && <Image src={img(o.image)} alt="" fill sizes="(max-width: 640px) 40vw, 220px" className={`transition-transform duration-500 group-hover:scale-[1.03] ${isPhoto(o.image) ? "object-cover" : "object-contain p-[10%]"}`} />}
              </span>
              <span className="mt-2.5 block text-[15px] font-bold">{tr(lang, o, "name")}</span>
            </Link>
          ))}
        </Rail>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold sm:text-2xl">{t.bestTitle}</h2>
          <Link href={`/${lang}/shop`} className="text-sm font-semibold text-primary underline underline-offset-4">{t.discover}</Link>
        </div>
        <Rail label={t.bestTitle} prev={t.prev} next={t.next}>
          {products.slice(0, 8).map((p) => (
            <ProductCard key={p.slug} p={p} lang={lang} today={t.deliversToday} newLabel={t.newBadge} />
          ))}
        </Rail>
      </section>

      <section id="new" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-12 sm:px-6">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold sm:text-2xl">{t.newTitle}</h2>
          <Link href={`/${lang}/shop`} className="text-sm font-semibold text-primary underline underline-offset-4">{t.discover}</Link>
        </div>
        <Rail label={t.newTitle} prev={t.prev} next={t.next}>
          {products.filter((p) => p.is_new).map((p) => (
            <ProductCard key={p.slug} p={p} lang={lang} today={t.deliversToday} newLabel={t.newBadge} />
          ))}
        </Rail>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <ul className="grid grid-cols-3 gap-2 sm:gap-4">
          {t.trust.map(([big, small]) => (
            <li key={big} className="rounded-2xl bg-tile px-2 py-4 text-center sm:px-6 sm:py-6">
              <b className="block text-base font-extrabold text-primary sm:text-2xl">{big}</b>
              <span className="mt-1 block text-[11.5px] leading-5 text-mute sm:text-sm">{small}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <h2 className="text-xl font-bold sm:text-2xl">{t.typesTitle}</h2>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {types.map((x) => (
            <li key={x.slug}>
              <Link href={`/${lang}/type/${x.slug}`} className="flex flex-col items-center gap-2 rounded-2xl border border-line px-2 py-4 text-sm font-semibold hover:border-primary">
                {x.image && <Image src={img(x.image)} alt="" width={96} height={96} className="size-16 object-contain sm:size-20" />}
                {tr(lang, x, "name")}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <h2 className="text-xl font-bold sm:text-2xl">{t.howTitle}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {t.how.map(([h, d], i) => (
            <li key={h} className="flex gap-4 rounded-2xl border border-line p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-white">{num(lang, i + 1)}</span>
              <div>
                <b className="block font-bold">{h}</b>
                <span className="text-sm leading-6 text-mute">{d}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RecentlyViewed lang={lang} products={products} />
      </div>
    </>
  );
}
