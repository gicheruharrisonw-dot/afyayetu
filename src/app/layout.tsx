import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AfyaYetu — Afya yako, kila siku | Kenya's Digital Healthcare Marketplace",
  description:
    "Find verified doctors, clinics, labs and home care across all 47 counties. Book, pay with M-Pesa, and manage your health records — AfyaYetu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
