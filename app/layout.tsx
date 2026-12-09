import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Right Click | رايت كليك",
  description: "نظام نقاط بيع سريع للبقالات",
  applicationName: "Right Click"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}