import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

/**
 * Self-hosted latin subsets. Committed under src/fonts so builds stay
 * deterministic and work offline (no Google Fonts fetch at build time).
 */
const display = localFont({
  src: "./../fonts/PlusJakartaSans-latin.woff2",
  variable: "--font-plus-jakarta",
  display: "swap",
  weight: "200 800",
});

const mono = localFont({
  src: "./../fonts/JetBrainsMono-latin.woff2",
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: "100 800",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lapakkilat.id";
const OG_IMAGE = `${SITE_URL}/assets/og/og-card-wa-link-preview-1200x630.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LapakKilat-Agent | Autonomous Re-Commerce & Live-Bargaining Storefront",
    template: "%s | LapakKilat-Agent",
  },
  description:
    "Satu foto meja menjadi katalog studio, antrean tawar paralel, bundel dinamis, dan persetujuan HITL 1-klik. Tech League 2026.",
  applicationName: "LapakKilat-Agent",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon-180x180.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "LapakKilat-Agent",
    description:
      "Autonomous Re-Commerce & Live-Bargaining Storefront. 1 foto, katalog studio, negosiator otonom.",
    type: "website",
    locale: "id_ID",
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LapakKilat-Agent",
    description: "1 foto meja menjadi katalog studio dan negosiator otonom.",
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0e10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
