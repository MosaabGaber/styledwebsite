"use client";

import { Check, Copy, MapPin, Phone, TriangleAlert } from "lucide-react";
import type { PackingOrder } from "@/lib/admin/types";
import ProductImage from "./ProductImage";

const cairoTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

interface Props {
  order: PackingOrder;
  saving: boolean;
  onToggle: (order: PackingOrder) => void;
  onCopy: (trackingNumber: string) => void;
}

export default function OrderCard({ order, saving, onToggle, onCopy }: Props) {
  const isCod = order.paymentMethod === "COD";
  const isNumericSize = /^\d/.test(order.size);

  return (
    <article className="glass packing-card flex flex-col p-5" aria-label={`Order ${order.id}`}>
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">#{order.id}</p>
          <time dateTime={order.createdAt} className="text-sm text-white/75">
            {cairoTime.format(new Date(order.createdAt))}
          </time>
        </div>
        {order.shipment ? (
          <span className={`pill tone-${order.shipment.tone}`}>{order.shipment.label}</span>
        ) : (
          <span className="pill tone-red">
            <TriangleAlert className="h-4 w-4" aria-hidden /> No Bosta shipment
          </span>
        )}
      </header>

      <ProductImage path={order.image} alt={order.productName} />

      <div className="mt-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold leading-snug">{order.productName}</h2>
          <p className="mt-1 text-white/80">{order.color}</p>
        </div>
        <p className="flex-none text-right">
          <span className="block text-sm text-white/75">Size</span>
          <span
            className={`block font-extrabold tabular-nums leading-none tracking-tight ${
              isNumericSize ? "text-7xl" : "text-3xl"
            }`}
          >
            {order.size}
          </span>
        </p>
      </div>

      <div className="mt-4 border-t border-white/15 pt-4">
        <p dir="auto" className="text-lg font-semibold">{order.customerName}</p>
        <p className="mt-1 flex gap-2 text-white/85">
          <MapPin className="mt-1 h-4 w-4 flex-none" aria-hidden />
          <span dir="auto" className="min-w-0 break-words">
            {[order.city, order.address].filter(Boolean).join(", ")}
          </span>
        </p>
        <a href={`tel:${order.phone}`} className="flex min-h-12 items-center gap-2 text-white/85">
          <Phone className="h-4 w-4 flex-none" aria-hidden />
          <span className="tabular-nums">{order.phone}</span>
        </a>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className={`pill ${isCod ? "tone-amber" : "tone-blue"}`}>{order.paymentMethod}</span>
        <p className="text-white/75">
          Collect{" "}
          <strong className="ml-1 text-xl text-white tabular-nums">
            {order.toCollect.toLocaleString("en-US")} EGP
          </strong>
        </p>
      </div>

      <div className="mt-auto pt-3">
        {order.trackingNumber && (
          <button
            type="button"
            onClick={() => onCopy(order.trackingNumber!)}
            aria-label={`Copy tracking number ${order.trackingNumber}`}
            className="mb-2 flex min-h-12 w-full items-center justify-between text-white/85"
          >
            <span>Tracking</span>
            <span className="flex items-center gap-2 font-medium tabular-nums">
              {order.trackingNumber}
              <Copy className="h-4 w-4" aria-hidden />
            </span>
          </button>
        )}
        <button
          type="button"
          role="switch"
          aria-checked={order.packed}
          aria-busy={saving}
          onClick={() => !saving && onToggle(order)}
          className="pack-toggle"
        >
          Packed
          <span className="track" aria-hidden>
            <span className="thumb">
              <Check className="h-4 w-4" strokeWidth={3} />
            </span>
          </span>
        </button>
      </div>
    </article>
  );
}
