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
  const titleFont = lang === "ar" ? "font-script text-[2.6rem] leading-[1.25] sm:text-6xl" : "text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl";

  return (
    <>
      <section className="bg-blush">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pb-8 pt-8 sm:px-6 md:grid-cols-[1.05fr_1fr] md:gap-10 md:py-14">
          <div className="min-w-0">
            <h1 className={`${titleFont} text-nile`}>{t.hero.title}</h1>
            <p className="mt-4 max-w-[34rem] text-base leading-8 text-ink/80 sm:text-lg">{t.hero.lead}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${lang}/shop`} className="inline-flex min-h-12 items-center rounded-full bg-nile px-6 font-medium text-white hover:bg-nile-2">
                {t.hero.cta}
              </Link>
              <Link href={`/${lang}/occasion/love`} className="inline-flex min-h-12 items-center rounded-full border border-nile/20 bg-white px-6 font-medium text-nile hover:border-nile">
                {t.hero.cta2}
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/70">
              {t.hero.perks.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-nile-2"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-md">
            <div className="absolute inset-[7%] rounded-full bg-white/70" />
            <Image src={img("prod-round")} alt={tr(lang, products[0], "name")} fill priority fetchPriority="high" sizes="(max-width: 640px) 88vw, 448px" className="object-contain drop-shadow-[0_24px_30px_rgba(18,58,44,.18)]" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.occasionsTitle}</h2>
        <ul className="no-scrollbar -mx-4 mt-5 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-7 sm:px-0">
          {occasions.map((o) => (
            <li key={o.slug} className="w-[5.5rem] shrink-0 sm:w-auto">
              <Link href={`/${lang}/occasion/${o.slug}`} className="group flex flex-col items-center gap-2 text-center text-[13px] font-medium sm:text-sm">
                <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-stone ring-1 ring-line transition group-hover:ring-nile">
                  {o.image && <Image src={img(o.image)} alt="" fill sizes="(max-width: 640px) 88px, 150px" className={isPhoto(o.image) ? "object-cover" : "object-contain p-[12%]"} />}
                </span>
                {tr(lang, o, "name")}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.bestTitle}</h2>
          <Link href={`/${lang}/shop`} className="text-sm font-medium text-nile underline-offset-4 hover:underline">{t.seeAll}</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
          {products.slice(0, 8).map((p) => (
            <ProductCard key={p.slug} p={p} lang={lang} today={t.deliversToday} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.typesTitle}</h2>
        <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {types.map((x) => (
            <li key={x.slug}>
              <Link href={`/${lang}/type/${x.slug}`} className="flex flex-col items-center gap-2 rounded-2xl bg-stone px-2 py-4 text-sm font-medium hover:bg-blush">
                {x.image && <Image src={img(x.image)} alt="" width={96} height={96} className="size-16 object-contain sm:size-20" />}
                {tr(lang, x, "name")}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.howTitle}</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {t.how.map(([h, d], i) => (
            <li key={h} className="flex gap-4 rounded-2xl border border-line p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-nile text-sm font-semibold text-white">{num(lang, i + 1)}</span>
              <div>
                <b className="block font-medium">{h}</b>
                <span className="text-sm leading-6 text-mute">{d}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
