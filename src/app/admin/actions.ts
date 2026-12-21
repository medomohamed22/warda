"use server";

import { createClient } from "@supabase/supabase-js";
import { updateTag } from "next/cache";

/** After the admin edits the catalog, drop the cached shop pages so customers see the change at once. */
export async function refreshCatalog(accessToken: string): Promise<{ ok: boolean }> {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });
  const { data, error } = await db.auth.getUser(accessToken);
  if (error || data.user?.app_metadata?.role !== "admin") return { ok: false };
  updateTag("catalog");
  return { ok: true };
}
