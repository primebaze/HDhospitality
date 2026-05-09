import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — HD Restaurant Group",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ cursor: "auto" }}>
      <style>{`
        .admin-root, .admin-root * { cursor: auto !important; }
        .admin-root button, .admin-root a, .admin-root [role="button"] { cursor: pointer !important; }
        .admin-root input, .admin-root textarea, .admin-root select { cursor: text !important; }
      `}</style>
      <div className="admin-root">{children}</div>
    </div>
  );
}
