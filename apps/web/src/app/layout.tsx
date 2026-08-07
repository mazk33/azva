import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PRIZM", template: "%s | PRIZM" },
  description: "Automation diligence and self-assessment by AZVA Consulting",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
