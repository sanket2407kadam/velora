
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Returns & Refunds | VELORA Admin",
  description: "Manage customer return requests and refunds.",
};

export default function ReturnsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
