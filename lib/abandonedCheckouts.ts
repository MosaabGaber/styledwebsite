import "server-only";
import { createClient } from "@supabase/supabase-js";
import { normalizeEgyptianMobile } from "@/lib/phone";

export const ABANDONED_TABLE = "abandoned_checkouts";

export interface AbandonedCheckout {
  id: number;
  phone: string;
  customer_name: string | null;
  product_name: string | null;
  size: string | null;
  color: string | null;
  price: string | null;
  updated_at: string;
}

/** The table has RLS on and no policies, so only the service role key can reach it. */
export function abandonedDb() {
  return createClient(process.env.SUPABASE_URL || "", process.env.SUPABASE_SERVICE_ROLE_KEY || "", {
    auth: { persistSession: false },
    global: { fetch: (url, options) => fetch(url, { ...options, cache: "no-store" }) },
  });
}

/** Never throws: an order must go through whatever happens here. */
export async function markConverted(rawPhone: unknown) {
  try {
    const phone = normalizeEgyptianMobile(rawPhone);
    if (!phone) return;
    const { error } = await abandonedDb()
      .from(ABANDONED_TABLE)
      .update({ converted_at: new Date().toISOString() })
      .eq("phone", phone);
    // Only the code: Postgres error details can contain the phone number.
    if (error) console.error("Abandoned checkout: could not mark converted:", error.code);
  } catch {
    console.error("Abandoned checkout: could not mark converted");
  }
}
