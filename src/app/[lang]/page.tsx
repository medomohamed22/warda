import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";
import { img, isPhoto } from "@/lib/format";
import { num, tr, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  const hero = products.find((p) => p.slug === "garden") ?? products[0];

  return (
    <>
      {/* hero: one big bouquet, the words laid over its lower edge on phones and beside it on wider screens */}
      <section className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="relative overflow-hidden rounded-[28px] bg-blush md:grid md:grid-cols-2 md:items-center">
          <div className="relative aspect-[5/4] md:order-2 md:aspect-square">
            <Image
              src={img(hero.image)}
              alt={tr(lang, hero, "name")}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-contain p-[6%] drop-shadow-[0_22px_28px_rgba(158,42,74,.18)]"
            />
          </div>
          <div className="relative -mt-20 bg-gradient-to-b from-transparent via-blush to-blush px-5 pb-6 pt-16 md:mt-0 md:bg-none md:px-12 md:py-14">
            <h1 className="text-[2rem] font-extrabold leading-tight sm:text-5xl">{t.hero.title}</h1>
            <p className="mt-2 max-w-md text-[15px] leading-7 text-ink/75 md:hidden">{t.hero.short}</p>
            <p className="mt-4 hidden max-w-md text-lg leading-8 text-ink/75 md:block">{t.hero.lead}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={`/${lang}/shop`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-7 font-bold text-white hover:bg-primary-hover">
                {t.hero.cta}
              </Link>
              <Link href={`/${lang}/occasion/love`} className="hidden min-h-12 items-center rounded-full border border-primary/25 bg-white px-6 font-semibold text-primary hover:border-primary sm:inline-flex">
                {t.hero.cta2}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="occasions" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-10 sm:px-6">
        <h2 className="text-xl font-bold sm:text-2xl">{t.occasionsTitle}</h2>
        <ul className="no-scrollbar -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-1 pt-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:px-0">
          {occasions.map((o) => (
            <li key={o.slug} className="w-[5.25rem] shrink-0 sm:w-auto">
              <Link href={`/${lang}/occasion/${o.slug}`} className="group flex flex-col items-center gap-2 text-center text-[13px] font-semibold sm:text-sm">
                <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-tile ring-2 ring-ring transition group-hover:ring-primary">
                  {o.image && <Image src={img(o.image)} alt="" fill sizes="(max-width: 640px) 84px, 150px" className={isPhoto(o.image) ? "object-cover" : "object-contain p-[12%]"} />}
                </span>
                {tr(lang, o, "name")}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold sm:text-2xl">{t.bestTitle}</h2>
          <Link href={`/${lang}/shop`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">{t.seeAll}</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-4">
          {products.slice(0, 8).map((p) => (
            <ProductCard key={p.slug} p={p} lang={lang} today={t.deliversToday} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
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
    </>
  );
}
