
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products Management | VELORA Admin",
  description: "Manage VELORA products, pricing, categories and inventory.",
};

export default function ProductsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
