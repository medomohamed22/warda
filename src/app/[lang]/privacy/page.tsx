import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import InfoArticle from "@/components/InfoArticle";
import { isLang, type Lang } from "@/i18n/config";
import { getInfoPage } from "@/i18n/pages";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  const page = getInfoPage(isLang(lang) ? lang : "ar", "privacy");
  return pageMeta(isLang(lang) ? lang : "ar", "/privacy", { title: page.title, description: page.intro });
}

export default async function Page({ params }: PageProps<"/[lang]/privacy">) {
  const lang = (await params).lang as Lang;
  return <InfoArticle page={getInfoPage(lang, "privacy")} />;
}
