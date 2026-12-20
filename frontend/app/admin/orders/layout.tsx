
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Orders Management | VELORA Admin",
  description: "Manage VELORA customer orders and deliveries.",
};

export default function OrdersLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
