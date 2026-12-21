export type StatusTone = "green" | "amber" | "red" | "blue" | "gray";

export interface ShipmentStatus {
  label: string;
  tone: StatusTone;
}

export interface PackingOrder {
  id: number;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  productName: string;
  /** Short name for the pull list, e.g. "Samba Green". */
  shortName: string;
  image: string | null;
  size: string;
  color: string;
  paymentMethod: string;
  /** Cash the courier collects, shipping included. */
  toCollect: number;
  trackingNumber: string | null;
  /** null when the order has no Bosta shipment. */
  shipment: ShipmentStatus | null;
  packed: boolean;
  packedAt: string | null;
}
