
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Analytics | VELORA Admin",
  description: "VELORA Admin Analytics Dashboard",
};

export default function AnalyticsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
