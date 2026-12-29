import { NextRequest, NextResponse } from "next/server";
import { ABANDONED_TABLE, abandonedDb } from "@/lib/abandonedCheckouts";
import { normalizeEgyptianMobile } from "@/lib/phone";
import { products } from "@/lib/products";

const text = (value: unknown, maxLength: number) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, maxLength) : "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const phone = normalizeEgyptianMobile(body?.phone);
    // This route is public, so product name and price come from our own list, not from the request.
    const product = products.find((p) => p.id === body?.productId);
    if (!phone || !product) return NextResponse.json({ saved: false });

    const size = text(body.size, 20);
    const color = text(body.color, 60);
    const name = text(body.name, 100);
    const city = text(body.city, 100);

    const db = abandonedDb();
    const { data: existing, error: readError } = await db
      .from(ABANDONED_TABLE)
      .select("product_id, size, color, notified_at")
      .eq("phone", phone)
      .maybeSingle();
    if (readError) throw readError;

    const cartChanged =
      existing &&
      (existing.product_id !== product.id ||
        (existing.size ?? "") !== size ||
        (existing.color ?? "") !== color);

    const { error } = await db.from(ABANDONED_TABLE).upsert(
      {
        phone,
        product_id: product.id,
        product_name: product.name,
        size: size || null,
        color: color || null,
        price: String(product.price),
        updated_at: new Date().toISOString(),
        // Left out while empty, so a returning visitor does not wipe what we already have.
        ...(name && { customer_name: name }),
        ...(city && { city }),
        ...(existing?.notified_at && cartChanged && { notified_at: null, converted_at: null }),
      },
      { onConflict: "phone" }
    );
    if (error) throw error;

    return NextResponse.json({ saved: true });
  } catch (error) {
    // Only the code: Postgres error details can contain the phone number.
    console.error("Abandoned checkout: could not save:", (error as { code?: string })?.code ?? "unknown");
    return NextResponse.json({ saved: false }, { status: 500 });
  }
}
