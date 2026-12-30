import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";

// The admin area keeps its own fonts; the public site uses Montserrat (see app/layout.tsx).
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Admin — HD Restaurant Group",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${inter.variable} ${cormorant.variable}`} style={{ cursor: "auto", fontFamily: "var(--font-inter), sans-serif", fontWeight: 300 }}>
      <style>{`
        .admin-root, .admin-root * { cursor: auto !important; }
        .admin-root button, .admin-root a, .admin-root [role="button"] { cursor: pointer !important; }
        .admin-root input, .admin-root textarea, .admin-root select { cursor: text !important; }
      `}</style>
      <div className="admin-root">{children}</div>
    </div>
  );
}
