import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl font-bold">الصفحة دي مش موجودة</h1>
      <p className="mt-3 text-mute">ممكن يكون البوكيه اتشال أو الرابط اتغيّر.</p>
      <Link href="/shop" className="mt-6 inline-block rounded-full bg-rose px-6 py-3 font-semibold text-white">
        شوف كل البوكيهات
      </Link>
    </div>
  );
}
