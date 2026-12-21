"use server";

import { placeOrder, type OrderResult } from "@/lib/catalog";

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
    if (res.ok) return res;
    const code = KNOWN.find((k) => res.error.includes(k)) ?? "generic";
    return { ok: false, code };
  } catch {
    return { ok: false, code: "generic" };
  }
}
