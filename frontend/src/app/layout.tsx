import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Park Ticket & Management Platform",
  description: "Single-park management and ticket booking platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
