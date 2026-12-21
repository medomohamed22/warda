import type { Metadata } from "next";
import Orders from "@/components/admin/Orders";

export const metadata: Metadata = { title: "الطلبات" };

export default function Page() {
  return <Orders />;
}
