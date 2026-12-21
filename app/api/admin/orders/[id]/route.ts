import { NextRequest, NextResponse } from "next/server";
import { hasSession } from "@/lib/admin/session";
import { setPacked } from "@/lib/admin/orders";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasSession())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const id = Number((await params).id);
  const body = await request.json().catch(() => null);
  if (!Number.isSafeInteger(id) || typeof body?.packed !== "boolean") {
    return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  }
  try {
    const saved = await setPacked(id, body.packed);
    if (!saved) return NextResponse.json({ message: "Order not found" }, { status: 404 });
    return NextResponse.json(saved);
  } catch (error) {
    console.error(`Packing dashboard: could not update order ${id}:`, error);
    return NextResponse.json({ message: "Could not update order" }, { status: 500 });
  }
}
