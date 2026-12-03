import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Culinaire Malaysia 2027 · Malaysia's Premier Culinary Competition", template: "%s · Culinaire Malaysia" },
  description:
    "Culinaire Malaysia — the biennial culinary competition for hotel professionals since 1993. Register competitors online, view classes, schedule, judges, results and the Hall of Fame.",
  openGraph: { type: "website", siteName: "Culinaire Malaysia", images: ["/seed/p16.jpg"] },
  // Demo build: keep out of search engines so it never competes with the official site
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
