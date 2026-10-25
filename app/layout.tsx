import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const serif = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HORAE — Small-batch perfume, 200 bottles at a time",
  description:
    "HORAE is a perfume atelier that makes only 200 bottles of every scent. Scroll to see how a fragrance changes on skin over eight hours.",
  openGraph: {
    title: "HORAE — Small-batch perfume",
    description: "Five scents, 50 ml each, 200 bottles per batch. Blended and filled by hand.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#140806",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
