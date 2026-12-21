import type { Metadata } from "next";
import { Suspense } from "react";
import TrackView from "@/components/TrackView";
import { isLang, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

export async function generateMetadata({ params }: PageProps<"/[lang]/track">): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ar").track.title, robots: { index: false } };
}

export default async function TrackPage({ params }: PageProps<"/[lang]/track">) {
  const lang = (await params).lang as Lang;
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Suspense fallback={<p className="py-20 text-center text-mute">…</p>}>
        <TrackView lang={lang} />
      </Suspense>
    </div>
  );
}
