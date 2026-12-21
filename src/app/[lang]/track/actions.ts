"use server";

import { trackOrder, type Tracking } from "@/lib/catalog";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PHONE = /^01[0125][0-9]{8}$/;
const ORDER = /^W-\d{4,7}$/;

/** Public order tracking: by the private link token, or by order number + checkout phone. */
export async function findTracking(args: { token?: string; orderNo?: string; phone?: string }): Promise<Tracking | null> {
  try {
    if (args.token) return UUID.test(args.token) ? await trackOrder({ token: args.token }) : null;
    const no = (args.orderNo ?? "").trim().toUpperCase();
    const ph = (args.phone ?? "").trim();
    if (!ORDER.test(no) || !PHONE.test(ph)) return null;
    return await trackOrder({ orderNo: no, phone: ph });
  } catch {
    return null;
  }
}
