import type { Metadata } from "next";
import OrderPlaced from "@/components/OrderPlaced";
import type { Lang } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false } };

export default async function OrderPlacedPage({ params }: PageProps<"/[lang]/order-placed">) {
  const lang = (await params).lang as Lang;
  return (
    <div className="px-4">
      <OrderPlaced lang={lang} />
    </div>
  );
}
