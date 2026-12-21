import "server-only";
import type { ShipmentStatus, StatusTone } from "./types";

// Same API and key the orders route creates shipments with.
const BOSTA_SEARCH_URL = "https://app.bosta.co/api/v2/deliveries/search";
const BATCH_SIZE = 50; // Bosta returns at most 50 deliveries per search
const TIMEOUT_MS = 8_000;
// Slightly under the dashboard's 60s refresh, so each refresh gets new data.
const CACHE_MS = 55_000;

const UNAVAILABLE: ShipmentStatus = { label: "Status unavailable", tone: "gray" };
const RETURN_TO_ORIGIN = 20;

const STATES: Record<number, [string, StatusTone]> = {
  10: ["Created", "blue"],
  11: ["Created", "blue"],
  20: ["Pickup assigned", "blue"],
  21: ["Picked up", "amber"],
  24: ["In transit", "amber"],
  25: ["In transit", "amber"],
  30: ["In transit", "amber"],
  41: ["Out for delivery", "amber"],
  45: ["Delivered", "green"],
  46: ["Returned", "red"],
  47: ["Delivery problem", "red"],
  48: ["Cancelled", "red"],
  49: ["Cancelled", "red"],
  60: ["Returned", "red"],
  100: ["Lost", "red"],
  101: ["Damaged", "red"],
};

interface BostaDelivery {
  trackingNumber?: string | number;
  state?: { code?: number; value?: string };
  type?: { code?: number } | number;
}

function describe(delivery: BostaDelivery): ShipmentStatus {
  const code = Number(delivery.state?.code);
  const type = typeof delivery.type === "object" ? delivery.type?.code : delivery.type;
  const [label, tone] = STATES[code] ?? [delivery.state?.value, "gray"];
  if (!label) return UNAVAILABLE;
  // The parcel is on its way back to us, not to the customer.
  if (type === RETURN_TO_ORIGIN && tone !== "red") {
    return tone === "green" ? { label: "Returned", tone: "red" } : { label: "Returning", tone: "red" };
  }
  return { label, tone };
}

const cache = new Map<string, { status: ShipmentStatus; at: number }>();

async function fetchBatch(trackingNumbers: string[], apiKey: string) {
  try {
    const response = await fetch(BOSTA_SEARCH_URL, {
      method: "POST",
      headers: { Authorization: apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ trackingNumbers, limit: BATCH_SIZE }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Bosta returned ${response.status}`);
    const body = await response.json();
    const deliveries: BostaDelivery[] = body?.data?.deliveries ?? [];
    const at = Date.now();
    for (const delivery of deliveries) {
      if (delivery.trackingNumber) {
        cache.set(String(delivery.trackingNumber), { status: describe(delivery), at });
      }
    }
  } catch (error) {
    console.error("Bosta status lookup failed:", error);
  }
}

/** Live status per tracking number. Never throws: failed lookups read "Status unavailable". */
export async function getShipmentStatuses(trackingNumbers: string[]) {
  const isFresh = (tn: string) => Date.now() - (cache.get(tn)?.at ?? 0) < CACHE_MS;
  const stale = [...new Set(trackingNumbers)].filter((tn) => !isFresh(tn));
  for (const tn of stale) cache.delete(tn);

  const apiKey = process.env.BOSTA_API_KEY;
  if (apiKey) {
    const batches: string[][] = [];
    for (let i = 0; i < stale.length; i += BATCH_SIZE) batches.push(stale.slice(i, i + BATCH_SIZE));
    await Promise.all(batches.map((batch) => fetchBatch(batch, apiKey)));
  } else {
    console.error("BOSTA_API_KEY is missing.");
  }
  return (tn: string) => cache.get(tn)?.status ?? UNAVAILABLE;
}
