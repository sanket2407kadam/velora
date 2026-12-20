
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VELORA | Premium Men's Fashion",
  description:
    "Discover timeless menswear, refined essentials and modern classics at VELORA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
