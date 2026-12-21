import { NextResponse } from "next/server";
import { hasSession } from "@/lib/admin/session";
import { listOrders } from "@/lib/admin/orders";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  if (!(await hasSession())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401, headers });
  }
  try {
    return NextResponse.json({ orders: await listOrders() }, { headers });
  } catch (error) {
    console.error("Packing dashboard: could not load orders:", error);
    return NextResponse.json({ message: "Could not load orders" }, { status: 500, headers });
  }
}
