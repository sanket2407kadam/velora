
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard | VELORA",
  description: "Manage VELORA store operations and business analytics.",
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
