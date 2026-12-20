
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customers Management | VELORA Admin",
  description: "Manage VELORA customers and customer profiles.",
};

export default function CustomersLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
