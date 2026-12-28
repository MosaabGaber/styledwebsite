import { feedResponse, renderCsv } from "@/lib/feed";

export const dynamic = "force-dynamic";

export function GET() {
  return feedResponse(renderCsv, "text/csv");
}
