
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account | VELORA",
  description:
    "Manage your VELORA profile, view your orders and track your purchases.",
};

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
