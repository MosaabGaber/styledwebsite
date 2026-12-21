import type { Metadata, Viewport } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Packing | Styled",
  description: null,
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#0d1030", viewportFit: "cover" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin">
      <div className="admin-backdrop" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      {children}
    </div>
  );
}
