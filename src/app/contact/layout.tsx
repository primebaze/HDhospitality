import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact — HD Restaurant Group",
  description: "Get in touch with HD Restaurant Group. We'd love to hear from you.",
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
