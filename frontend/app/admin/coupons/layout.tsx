
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coupons Management | VELORA Admin",
  description: "Create and manage VELORA store discount coupons.",
};

export default function CouponsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
