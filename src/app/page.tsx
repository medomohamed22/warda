import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { getFlowerTypes, getOccasions, getProducts } from "@/lib/catalog";
import { img, isPhoto } from "@/lib/format";

const STEPS = [
  ["اختار البوكيه", "والحجم والكارت والإضافات."],
  ["حدد الميعاد", "النهارده، أو أي يوم، وفي الفترة اللي تناسبك."],
  ["شوف الصورة", "بتوصلك صورة البوكيه على WhatsApp قبل ما يخرج."],
  ["يوصل في ميعاده", "ونبعتلك صورة وقت التسليم."],
];

export default async function Home() {
  const [products, occasions, types] = await Promise.all([getProducts(), getOccasions(), getFlowerTypes()]);
  return (
    <>
      <section className="bg-blush">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:min-h-[480px] md:grid-cols-2">
          <div>
            <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">
              ورد طبيعي يوصل
              <br />
              في نفس اليوم
            </h1>
            <p className="mt-4 max-w-md text-lg text-mute">
              بوكيهات متنسّقة بإيد في القاهرة والجيزة. اختار البوكيه والحجم والكارت، وصورته بتوصلك قبل ما يخرج.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/shop" className="rounded-full bg-rose px-6 py-3 font-semibold text-white">
                تسوّق البوكيهات
              </Link>
              <Link href="/occasion/love" className="rounded-full border border-line bg-white px-6 py-3 font-semibold">
                ورد للحب
              </Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-md">
            <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,#fff_0,#f6d0d8_72%)]" />
            <Image src={img("prod-round")} alt="بوكيه روز أحمر وبمبي وأبيض مع خضرة" fill priority sizes="(max-width: 768px) 90vw, 450px" className="object-contain drop-shadow-xl" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-3xl font-bold">تسوّق حسب المناسبة</h2>
        <p className="mt-1 text-mute">لكل مناسبة الورد اللي يقول اللي في قلبك.</p>
        <div className="mt-6 grid grid-cols-4 gap-3 md:grid-cols-7">
          {occasions.map((o) => (
            <Link key={o.slug} href={`/occasion/${o.slug}`} className="flex flex-col items-center gap-2 text-center text-sm font-semibold">
              <span className="relative aspect-square w-full overflow-hidden rounded-full border border-line bg-white transition-transform hover:-translate-y-1">
                {o.image && <Image src={img(o.image)} alt="" fill sizes="120px" className={isPhoto(o.image) ? "object-cover" : "object-contain p-[10%]"} />}
              </span>
              {o.name_ar}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold">الأكثر مبيعاً</h2>
            <p className="mt-1 text-mute">أكتر بوكيهات بيطلبها عملاءنا.</p>
          </div>
          <Link href="/shop" className="font-semibold text-rose">
            شوف الكل
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4">
          {products.slice(0, 8).map((p, i) => (
            <ProductCard key={p.slug} p={p} priority={i < 4} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <h2 className="font-display text-3xl font-bold">تسوّق حسب نوع الورد</h2>
        <div className="mt-6 grid grid-cols-3 gap-3 md:grid-cols-6">
          {types.map((t) => (
            <Link key={t.slug} href={`/type/${t.slug}`} className="flex flex-col items-center gap-2 rounded-2xl bg-soft p-4 font-semibold">
              {t.image && <Image src={img(t.image)} alt="" width={120} height={120} className="aspect-square object-contain" />}
              {t.name_ar}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <h2 className="font-display text-3xl font-bold">إزاي بنوصّل ورودك</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-2xl bg-soft p-5">
              <span className="mb-3 grid size-9 place-items-center rounded-full bg-rose font-bold text-white">{(i + 1).toLocaleString("ar-EG")}</span>
              <b className="block text-lg">{t}</b>
              <span className="text-mute">{d}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
