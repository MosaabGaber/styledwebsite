"use client";

import { usePathname } from "next/navigation";

/** Keeps the shop's navbar, footer and tracking pixel off the private admin pages. */
export default function HideOnAdmin({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
