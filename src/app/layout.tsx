import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AfyaYetu — Afya yako, kila siku | Kenya's Digital Healthcare Marketplace",
  description:
    "Find verified doctors, clinics, labs and home care across all 47 counties. Book, pay with M-Pesa, and manage your health records — AfyaYetu.",
  appleWebApp: { capable: true, title: "AfyaYetu", statusBarStyle: "black-translucent" },
};

// Mobile-first: proper scaling on phones, safe-area support, native app-like feel.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#004b2c",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
