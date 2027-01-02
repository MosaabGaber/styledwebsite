import type { Viewport } from "next";

// "cover" makes iPhones report the home-bar height, which the fixed buy bar adds as padding.
export const viewport: Viewport = { viewportFit: "cover" };

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}
