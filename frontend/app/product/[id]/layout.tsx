
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product Details | VELORA",
  description:
    "Explore premium men's fashion, modern essentials and timeless menswear at VELORA.",
};

export default function ProductLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
