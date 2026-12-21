"use server";

import { after } from "next/server";
import { placeOrder, type OrderResult } from "@/lib/catalog";
import { notifyNewOrder } from "@/lib/notify";

const KNOWN = [
  "invalid_recipient_name",
  "invalid_recipient_phone",
  "invalid_sender_name",
  "invalid_sender_phone",
  "invalid_address",
  "invalid_date",
  "cod_only_for_self",
];

// The database function validates and prices the order; here we only pass it on and translate its error code.
export async function submitOrder(payload: unknown): Promise<{ ok: true; order: OrderResult } | { ok: false; code: string }> {
  try {
    const res = await placeOrder(payload);
    if (res.ok) {
      const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "warda-medo7.vercel.app"}`;
      // Email the owner after the customer already has the confirmation.
      after(() => notifyNewOrder(res.order, payload, site));
      return res;
    }
    const code = KNOWN.find((k) => res.error.includes(k)) ?? "generic";
    return { ok: false, code };
  } catch {
    return { ok: false, code: "generic" };
  }
}
