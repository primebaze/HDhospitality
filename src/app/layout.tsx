import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "HD Restaurant Group — Hospitality Reimagined",
  description:
    "A full-service restaurant hospitality company dedicated to developing, operating, and elevating exceptional dining concepts.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={montserrat.variable}>
        {children}
      </body>
    </html>
  );
}
