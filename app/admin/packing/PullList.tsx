import { ChevronDown } from "lucide-react";
import type { PackingOrder } from "@/lib/admin/types";

/** Everything in "To pack", grouped by product and size, for pulling stock in one go. */
export default function PullList({ orders }: { orders: PackingOrder[] }) {
  const products = new Map<string, Map<string, number>>();
  for (const { shortName, size } of orders) {
    const sizes = products.get(shortName) ?? new Map<string, number>();
    sizes.set(size, (sizes.get(size) ?? 0) + 1);
    products.set(shortName, sizes);
  }
  if (products.size === 0) return null;

  return (
    <details open className="glass group mt-4 px-5 py-2">
      <summary className="flex min-h-12 list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        Stock to pull
        <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="grid gap-x-10 pb-3 md:grid-cols-2">
        {[...products].sort(([a], [b]) => a.localeCompare(b)).map(([name, sizes]) => (
          <li key={name} className="flex items-baseline justify-between gap-4 border-t border-white/12 py-2.5">
            <span className="text-white/85">{name}</span>
            <span className="flex flex-wrap justify-end gap-x-4 gap-y-1 tabular-nums">
              {[...sizes].sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })).map(([size, count]) => (
                <span key={size} className="whitespace-nowrap">
                  <strong>{size}</strong> <span className="text-white/75">x{count}</span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
