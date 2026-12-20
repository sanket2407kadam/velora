
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop All | VELORA",
  description:
    "Explore premium men's shirts, jackets, trousers and modern essentials at VELORA.",
};

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
