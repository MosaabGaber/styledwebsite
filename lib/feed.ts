import "server-only";
import { createClient } from "@supabase/supabase-js";
import { products } from "@/lib/products";

const SITE_URL = "https://www.styledeg.com";

/** Products whose id starts with this are in the feed, so new colors are included automatically. */
const FEED_ID_PREFIX = "adidas-samba-og-mule-fur";

const MAX_ADDITIONAL_IMAGES = 4;

export interface FeedItem {
  id: string;
  title: string;
  description: string;
  link: string;
  image_link: string;
  additional_image_link: string[];
  price: string;
  availability: "in stock" | "out of stock";
  condition: string;
  brand: string;
  color: string;
  item_group_id: string;
  google_product_category: string;
}

async function getInStockIds(): Promise<Set<string>> {
  const supabase = createClient(
    process.env.SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || "",
    {
      auth: { persistSession: false },
      global: { fetch: (url, options) => fetch(url, { ...options, cache: "no-store" }) },
    }
  );
  const { data, error } = await supabase
    .from("inventory")
    .select("product_id")
    .like("product_id", `${FEED_ID_PREFIX}%`)
    .gt("stock", 0);
  if (error) throw error;
  return new Set(data.map((row) => row.product_id));
}

async function getFeedItems(): Promise<FeedItem[]> {
  const inStockIds = await getInStockIds();
  const absolute = (path: string) => new URL(path, SITE_URL).href;

  return products
    .filter((p) => p.id.startsWith(FEED_ID_PREFIX))
    .map((p) => ({
      id: p.id,
      title: p.name,
      description: p.description.replace(/\s+/g, " ").trim(),
      link: absolute(`/product/${p.id}`),
      image_link: absolute(p.images[0]),
      additional_image_link: p.images.slice(1, 1 + MAX_ADDITIONAL_IMAGES).map(absolute),
      price: `${p.price.toFixed(2)} EGP`,
      // soldOut makes the site refuse orders whatever the stock says
      availability: !p.soldOut && inStockIds.has(p.id) ? "in stock" : "out of stock",
      condition: "new",
      brand: "Adidas",
      color: p.colors[0].name,
      item_group_id: FEED_ID_PREFIX,
      google_product_category: "Apparel & Accessories > Shoes",
    }));
}

/**
 * Cached by the CDN for 10 minutes. Not stale-while-revalidate: catalogs fetch rarely,
 * so each fetch would get the stock from the previous one.
 * If stock can't be read, answers 503 so catalogs keep their last data instead of wrong stock.
 */
export async function feedResponse(render: (items: FeedItem[]) => string, contentType: string) {
  try {
    return new Response(render(await getFeedItems()), {
      headers: {
        "Content-Type": `${contentType}; charset=utf-8`,
        "Cache-Control": "public, max-age=0, s-maxage=600",
      },
    });
  } catch (err) {
    console.error("Product feed failed:", err);
    return new Response("Feed temporarily unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "300" },
    });
  }
}

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function renderXml(items: FeedItem[]) {
  const entries = items.map((item) => {
    const tags = Object.entries(item).flatMap(([key, value]) =>
      [value].flat().map((v) => `      <g:${key}>${escapeXml(v)}</g:${key}>`)
    );
    return `    <item>\n${tags.join("\n")}\n    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Styled</title>
    <link>${SITE_URL}</link>
    <description>Styled product feed</description>
${entries.join("\n")}
  </channel>
</rss>
`;
}

const CSV_COLUMNS: (keyof FeedItem)[] = [
  "id",
  "title",
  "description",
  "link",
  "image_link",
  "additional_image_link",
  "price",
  "availability",
  "condition",
  "brand",
  "color",
  "item_group_id",
  "google_product_category",
];

export function renderCsv(items: FeedItem[]) {
  const rows = items.map((item) =>
    CSV_COLUMNS.map((key) => `"${[item[key]].flat().join(",").replace(/"/g, '""')}"`).join(",")
  );
  return [CSV_COLUMNS.join(","), ...rows].join("\r\n") + "\r\n";
}
