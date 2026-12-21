import Link from "next/link";
import Image from "next/image";

const NAV = [
  ["/", "الرئيسية"],
  ["/shop", "كل البوكيهات"],
  ["/occasion/love", "حب"],
  ["/occasion/birthday", "عيد ميلاد"],
  ["/occasion/new-baby", "مولود جديد"],
  ["/occasion/graduation", "نجاح وتخرّج"],
  ["/occasion/wedding", "خطوبة وفرح"],
] as const;

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="bg-leaf px-4 py-1.5 text-center text-sm text-[#d6e7da]">
        اطلب قبل ٤ العصر يوصل النهارده في القاهرة والجيزة · صورة بوكيهك بتوصلك على WhatsApp قبل ما يخرج
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex min-h-16 items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-display text-3xl font-bold">
            <Image src="/images/rose-red-1.webp" alt="" width={36} height={36} priority />
            وردة
          </Link>
        </div>
        <nav aria-label="الأقسام" className="-mx-1 flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none]">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="shrink-0 rounded-full px-3.5 py-2 text-[15px] font-medium text-mute hover:bg-soft hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
