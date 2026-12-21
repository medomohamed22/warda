import type { Metadata } from "next";
import Products from "@/components/admin/Products";

export const metadata: Metadata = { title: "المنتجات" };

export default function Page() {
  return <Products />;
}
