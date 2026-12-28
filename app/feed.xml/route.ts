import { feedResponse, renderXml } from "@/lib/feed";

export const dynamic = "force-dynamic";

export function GET() {
  return feedResponse(renderXml, "application/xml");
}
