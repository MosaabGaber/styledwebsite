import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { ABANDONED_TABLE, abandonedDb, type AbandonedCheckout } from "@/lib/abandonedCheckouts";
import { buildAbandonedEmail } from "@/lib/abandonedEmail";
import { normalizeEgyptianMobile } from "@/lib/phone";

const MINUTE = 60_000;
/** Keeps one run short. Anything left over goes out on the next run. */
const MAX_EMAILS_PER_RUN = 20;

const headers = { "Cache-Control": "private, no-store" };
const sha256 = (value: string) => createHash("sha256").update(value).digest();

function isAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given =
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    request.nextUrl.searchParams.get("token") ??
    "";
  return timingSafeEqual(sha256(given), sha256(secret));
}

function isTestOrOwner(row: AbandonedCheckout) {
  if (`${row.customer_name ?? ""} ${row.phone}`.toLowerCase().includes("test")) return true;
  const owner = normalizeEgyptianMobile(process.env.OWNER_PHONE);
  return owner !== null && row.phone === owner;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers });
  }

  const to = process.env.NOTIFICATION_EMAIL;
  if (!process.env.RESEND_API_KEY || !to) {
    console.error("Abandoned checkouts: Resend API key or notification email is missing.");
    return NextResponse.json({ message: "Email is not configured" }, { status: 500, headers });
  }

  try {
    const db = abandonedDb();
    const now = Date.now();
    const { data, error } = await db
      .from(ABANDONED_TABLE)
      .select("id, phone, customer_name, product_name, size, color, price, updated_at")
      .is("notified_at", null)
      .is("converted_at", null)
      .lt("updated_at", new Date(now - 10 * MINUTE).toISOString())
      .gt("updated_at", new Date(now - 24 * 60 * MINUTE).toISOString())
      .order("updated_at", { ascending: true });
    if (error) throw error;

    const rows = (data as AbandonedCheckout[]).filter((row) => !isTestOrOwner(row));
    const resend = new Resend(process.env.RESEND_API_KEY);
    let sent = 0;
    let failed = 0;

    for (const row of rows.slice(0, MAX_EMAILS_PER_RUN)) {
      const { error: sendError } = await resend.emails.send(
        { from: "orders@styledeg.com", to, ...buildAbandonedEmail(row) },
        // Overlapping runs, or a retry after notified_at failed to save, cannot email twice.
        { idempotencyKey: `abandoned-checkout/${row.id}/${row.updated_at}` }
      );

      // Another run is sending this one right now and will mark it.
      if (sendError?.name === "concurrent_idempotent_requests") continue;
      // invalid_idempotent_request: this alert already went out (the "left" time differs), so just mark it.
      if (sendError && sendError.name !== "invalid_idempotent_request") {
        console.error("Abandoned checkouts: email failed:", sendError.name);
        failed++;
        continue;
      }

      const { error: markError } = await db
        .from(ABANDONED_TABLE)
        .update({ notified_at: new Date().toISOString() })
        .eq("id", row.id);
      if (markError) {
        console.error("Abandoned checkouts: could not save notified_at:", markError.code);
        failed++;
      } else if (!sendError) {
        sent++;
      }
    }

    return NextResponse.json({ sent, failed }, { status: failed ? 500 : 200, headers });
  } catch (error) {
    console.error("Abandoned checkouts: run failed:", (error as { code?: string })?.code ?? "unknown");
    return NextResponse.json({ message: "Run failed" }, { status: 500, headers });
  }
}
