"use server";

import { after } from "next/server";
import { attachPaymentProof, paymentTarget } from "@/lib/catalog";
import { notifyPaymentProof } from "@/lib/notify";

const PHONE = /^01[0125][0-9]{8}$/;
const ORDER = /^W-\d{4,7}$/i;

export type Target = { order_no: string; total: number; payable: boolean; has_proof: boolean };

/** Finds an order the customer can pay for by InstaPay. */
export async function findOrder(orderNo: string, phone: string): Promise<{ ok: true; target: Target } | { ok: false; code: "not_found" | "not_instapay" | "generic" }> {
  const no = orderNo.trim().toUpperCase();
  const ph = phone.trim();
  if (!ORDER.test(no) || !PHONE.test(ph)) return { ok: false, code: "not_found" };
  try {
    const t = await paymentTarget(no, ph);
    if (!t) return { ok: false, code: "not_found" };
    if (t.payment_method !== "instapay") return { ok: false, code: "not_instapay" };
    return { ok: true, target: { order_no: t.order_no, total: t.total, payable: t.payment_status === "pending" && t.status !== "cancelled", has_proof: t.has_proof } };
  } catch {
    return { ok: false, code: "generic" };
  }
}

/** Called after the browser uploaded the screenshot to storage. */
export async function confirmProof(orderNo: string, phone: string, path: string): Promise<{ ok: boolean }> {
  const res = await attachPaymentProof(orderNo, phone, path);
  if (!res.ok) return { ok: false };
  const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "warda-medo7.vercel.app"}`;
  after(() => notifyPaymentProof(res.order.order_no, res.order.total, site));
  return { ok: true };
}
