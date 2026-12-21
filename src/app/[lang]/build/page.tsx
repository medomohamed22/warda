import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Crumbs from "@/components/Crumbs";
import Builder from "@/components/Builder";
import { getBuildOptions, getOptions } from "@/lib/catalog";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/build">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return pageMeta(l, "/build", { title: getDict(l).build.title });
}

export default async function BuildPage({ params }: PageProps<"/[lang]/build">) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const [{ flowers, containers, wraps }, { cards, addons }] = await Promise.all([getBuildOptions(), getOptions()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <Crumbs items={[[t.crumbs.home, `/${lang}`], [t.build.title, null]]} />
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t.build.title}</h1>
      <p className="mb-6 mt-2 max-w-2xl leading-7 text-mute">{t.build.lead}</p>
      <Builder lang={lang} flowers={flowers} containers={containers} wraps={wraps} cards={cards} addons={addons} />
    </div>
  );
}
