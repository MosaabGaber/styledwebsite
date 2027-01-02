import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

const MAX_ATTEMPTS = 20;

export type ReserveResult = "reserved" | "sold-out" | "no-record" | "error";

/**
 * Changes stock only if it still has the value we just read, and tries again if another order got
 * there first. Postgres runs the "stock = what we read" check and the update as one step, so two
 * buyers can never both take the last pair.
 */
async function changeStock(
  db: SupabaseClient,
  productId: string,
  size: number,
  change: 1 | -1
): Promise<ReserveResult> {
  try {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const { data: row, error: readError } = await db
        .from("inventory")
        .select("stock")
        .eq("product_id", productId)
        .eq("size", size)
        .maybeSingle();
      if (readError) throw readError;
      if (!row) return "no-record";
      if (change === -1 && row.stock <= 0) return "sold-out";

      const { data: updated, error: updateError } = await db
        .from("inventory")
        .update({ stock: row.stock + change })
        .eq("product_id", productId)
        .eq("size", size)
        .eq("stock", row.stock)
        .select("stock");
      if (updateError) throw updateError;
      if (updated.length > 0) return "reserved";
    }
    throw new Error("stock kept changing");
  } catch (error) {
    console.error(`Stock update failed for ${productId} size ${size}:`, error);
    return "error";
  }
}

/** Takes one pair out of stock. */
export const reserveStock = (db: SupabaseClient, productId: string, size: number) =>
  changeStock(db, productId, size, -1);

/** Puts back a pair taken by reserveStock when the order then failed. */
export const releaseStock = (db: SupabaseClient, productId: string, size: number) =>
  changeStock(db, productId, size, 1);
