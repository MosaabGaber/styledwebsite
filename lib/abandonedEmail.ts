import "server-only";
import type { AbandonedCheckout } from "@/lib/abandonedCheckouts";
import { toInternational } from "@/lib/phone";

// Names are typed by visitors, so everything is escaped before it goes into the HTML.
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function timeAgo(since: string) {
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(since).getTime()) / 60_000));
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours} hour${hours === 1 ? "" : "s"}${rest ? ` ${rest} min` : ""} ago`;
}

export function whatsappLink(row: AbandonedCheckout) {
  const firstName = (row.customer_name ?? "").trim().split(/\s+/)[0];
  const greeting = firstName ? `أهلاً ${firstName} 👋` : "أهلاً 👋";
  const item = `${row.product_name ?? ""}${row.size ? ` مقاس ${row.size}` : ""}`;
  const message = `${greeting} معاك مصعب من Styled. لاحظت إنك سيبت الأوردر: ${item}. لسه متاح وتقدر تستلمه كاش عند الاستلام 🤍 تحب أأكدلك الأوردر؟`;
  return `https://wa.me/${toInternational(row.phone)}?text=${encodeURIComponent(message)}`;
}

export function buildAbandonedEmail(row: AbandonedCheckout) {
  const name = row.customer_name?.trim() || "No name";
  const product = row.product_name ?? "";
  const price = Number(row.price);

  const details: [string, string][] = [
    ["Name", name],
    ["Phone", row.phone],
    ["Product", product],
    ["Color", row.color || "-"],
    ["Size", row.size || "-"],
    ["Price", price ? `${price.toLocaleString("en-US")} EGP` : "-"],
    ["Left", timeAgo(row.updated_at)],
  ];

  const rows = details
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 8px 0; color: #6b7280; width: 90px; vertical-align: top;">${label}</td>
          <td style="padding: 8px 0; color: #111827; font-weight: bold;" dir="auto">${escapeHtml(value)}</td>
        </tr>`
    )
    .join("");

  return {
    subject: `Left checkout: ${name} – ${product} ${row.size ?? ""}`.replace(/\s+/g, " ").trim(),
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 15px;">${rows}
        </table>
        <a href="${escapeHtml(whatsappLink(row))}" style="display: block; margin-top: 24px; padding: 18px; background-color: #25d366; color: #ffffff; border-radius: 10px; font-size: 18px; font-weight: bold; text-align: center; text-decoration: none;">Message on WhatsApp</a>
        <p style="margin: 16px 0 0; text-align: center;">
          <a href="tel:+${toInternational(row.phone)}" style="color: #6b7280; font-size: 14px;">Call</a>
        </p>
      </div>`,
  };
}
