import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers — HD Restaurant Group",
  description: "Join the HD Restaurant Group team. Browse open hospitality roles and apply online.",
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
