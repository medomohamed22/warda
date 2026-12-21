import Link from "next/link";

// Not-found pages get no params, so this one speaks both languages.
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-3xl font-semibold">الصفحة دي مش موجودة</h1>
      <p className="mt-2 text-mute" lang="en" dir="ltr">This page doesn&apos;t exist.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/ar/shop" className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-medium text-white">كل البوكيهات</Link>
        <Link href="/en/shop" lang="en" className="inline-flex min-h-12 items-center rounded-full border border-line px-6 font-medium">All bouquets</Link>
      </div>
    </div>
  );
}
