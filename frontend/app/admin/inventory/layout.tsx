
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inventory Management | VELORA Admin",
  description: "Manage VELORA product inventory and stock levels.",
};

export default function InventoryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
