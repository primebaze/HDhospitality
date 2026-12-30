import type { Metadata } from "next";
import { Inter } from "next/font/google";

// The admin area uses Inter; the public site uses Montserrat (see app/layout.tsx).
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Admin — HD Restaurant Group",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={inter.variable}>
      {/* The public site hides the normal mouse pointer; bring it back here */}
      <style>{`
        body, .admin-root, .admin-root * { cursor: auto !important; }
        .admin-root button, .admin-root button *, .admin-root a, .admin-root select, .admin-root input[type="checkbox"] { cursor: pointer !important; }
        .admin-root button:disabled { cursor: not-allowed !important; }
        .admin-root input:not([type="checkbox"]), .admin-root textarea { cursor: text !important; }
      `}</style>
      <div className="admin-root">{children}</div>
    </div>
  );
}
