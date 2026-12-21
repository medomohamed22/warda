import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { isLang, money, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import { getDelivery } from "@/lib/catalog";

const TEXT = {
  ar: {
    intro: "بنوصّل في نفس اليوم في القاهرة والجيزة للطلبات اللي قبل ٤ العصر، وتقدر تختار يوم التوصيل لحد شهرين قدام.",
    areas: "المناطق ورسوم التوصيل",
    slots: "مواعيد التوصيل",
    extra: "زيادة",
    free: "من غير زيادة",
    photo: "قبل ما البوكيه يخرج بنبعتلك صورته على واتساب، وتقدر تتابع طلبك من صفحة «تتبّع طلبك».",
  },
  en: {
    intro: "Same-day delivery across Cairo and Giza for orders placed before 4 pm. You can also pick a delivery day up to two months ahead.",
    areas: "Areas and delivery fees",
    slots: "Delivery windows",
    extra: "extra",
    free: "no extra fee",
    photo: "Before your bouquet leaves we send you a photo on WhatsApp, and you can follow your order on the “Track your order” page.",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/delivery">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return pageMeta(l, "/delivery", { title: getDict(l).pages.delivery, description: TEXT[l].intro });
}

export default async function DeliveryPage({ params }: PageProps<"/[lang]/delivery">) {
  const lang = (await params).lang as Lang;
  const t = TEXT[lang] ?? TEXT.ar;
  const { areas, slots } = await getDelivery();
  const cities = [...new Set(areas.map((a) => (lang === "en" ? a.city_en ?? a.city_ar : a.city_ar)))];
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">{getDict(lang).pages.delivery}</h1>
      <p className="mt-3 text-lg leading-8 text-mute">{t.intro}</p>

      <h2 className="mt-8 text-xl font-bold">{t.areas}</h2>
      {cities.map((city) => (
        <section key={city} className="mt-4 rounded-2xl bg-tile p-4">
          <h3 className="font-bold">{city}</h3>
          <ul className="mt-2 divide-y divide-line">
            {areas
              .filter((a) => (lang === "en" ? a.city_en ?? a.city_ar : a.city_ar) === city)
              .map((a) => (
                <li key={a.id} className="flex justify-between py-2">
                  <span>{lang === "en" ? a.name_en ?? a.name_ar : a.name_ar}</span>
                  <b>{money(lang, a.fee)}</b>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <h2 className="mt-8 text-xl font-bold">{t.slots}</h2>
      <ul className="mt-3 divide-y divide-line rounded-2xl border border-line px-4">
        {slots.map((s) => (
          <li key={s.slug} className="flex justify-between py-3">
            <span>{lang === "en" ? s.label_en ?? s.label_ar : s.label_ar}</span>
            <span className={s.extra_fee ? "font-bold" : "text-mute"}>{s.extra_fee ? `+${money(lang, s.extra_fee)}` : t.free}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 rounded-2xl bg-blush p-4 leading-7">{t.photo}</p>
    </article>
  );
}
