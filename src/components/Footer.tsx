import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#10241a] text-sm text-[#bcd4c3]">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-3xl font-bold text-white">وردة</p>
          <p className="mt-2">ورد طبيعي متنسّق بإيد، والتوصيل في القاهرة والجيزة في نفس اليوم.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <b className="text-white">تسوّق</b>
          <Link href="/shop">كل البوكيهات</Link>
          <Link href="/occasion/love">ورد للحب</Link>
          <Link href="/occasion/birthday">عيد ميلاد</Link>
        </div>
        <div className="flex flex-col gap-1.5">
          <b className="text-white">مساعدة</b>
          <span>مناطق التوصيل</span>
          <span>سياسة الاستبدال</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <b className="text-white">ملاحظة</b>
          <span>الصور من مكتبة Freepik، والأسعار تجريبية.</span>
        </div>
      </div>
    </footer>
  );
}
