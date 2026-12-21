import "server-only";
import { createClient } from "@supabase/supabase-js";
import { products } from "@/lib/products";
import { getShipmentStatuses } from "./bosta";
import type { PackingOrder } from "./types";

const MAX_ORDERS = 500;

function db() {
  return createClient(process.env.SUPABASE_URL || "", process.env.SUPABASE_SERVICE_ROLE_KEY || "", {
    auth: { persistSession: false },
    global: { fetch: (url, options) => fetch(url, { ...options, cache: "no-store" }) },
  });
}

const normalize = (value: string | null) => (value ?? "").trim().toLowerCase();

/** Never matches on color alone: a wrong picture is worse than none when packing. */
function findImage(productName: string, color: string): string | null {
  const name = normalize(productName);
  const exact = products.find((p) => normalize(p.name) === name);
  if (exact) return exact.images[0] ?? null;

  const model = name.split(" - ")[0];
  const sameModel = products.filter((p) => normalize(p.name).split(" - ")[0] === model);
  const match = sameModel.find((p) => p.colors.some((c) => normalize(c.name) === normalize(color)));
  return match?.images[0] ?? null;
}

function shorten(productName: string, color: string) {
  const short = productName
    .replace("Samba OG Mule Fur", "Samba")
    .replace(/^Adidas /, "")
    .replace(" - ", " ");
  return normalize(short).includes(normalize(color)) || productName.includes(" - ") ? short : `${short} ${color}`;
}

export async function listOrders(): Promise<PackingOrder[]> {
  const { data, error } = await db()
    .from("orders")
    .select(
      "id, created_at, customer_name, phone, address, city, product_name, size, color, price, payment_method, bosta_tracking_number, packed, packed_at"
    )
    .order("created_at", { ascending: false })
    .limit(MAX_ORDERS);
  if (error) throw error;

  const statusOf = await getShipmentStatuses(
    data.flatMap((o) => (o.bosta_tracking_number ? [String(o.bosta_tracking_number)] : []))
  );

  return data.map((o) => {
    const trackingNumber = o.bosta_tracking_number ? String(o.bosta_tracking_number) : null;
    const productName = o.product_name ?? "";
    const color = o.color ?? "";
    return {
      id: o.id,
      createdAt: o.created_at,
      customerName: o.customer_name ?? "",
      phone: String(o.phone ?? ""),
      address: o.address ?? "",
      city: o.city ?? "",
      productName,
      shortName: shorten(productName, color),
      image: findImage(productName, color),
      size: String(o.size ?? ""),
      color,
      paymentMethod: o.payment_method ?? "",
      // The orders route saves `price` with SHIPPING_FEE already added, and sends
      // that same amount to Bosta as the COD. Adding shipping here would double it.
      toCollect: o.payment_method === "COD" ? Number(o.price) || 0 : 0,
      trackingNumber,
      shipment: trackingNumber ? statusOf(trackingNumber) : null,
      packed: Boolean(o.packed),
      packedAt: o.packed_at,
    };
  });
}

/** Returns the saved state, or null when the order does not exist. */
export async function setPacked(id: number, packed: boolean) {
  const { data, error } = await db()
    .from("orders")
    .update({ packed, packed_at: packed ? new Date().toISOString() : null })
    .eq("id", id)
    .select("packed, packed_at")
    .maybeSingle();
  if (error) throw error;
  return data ? { packed: Boolean(data.packed), packedAt: data.packed_at as string | null } : null;
}
