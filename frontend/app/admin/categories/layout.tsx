
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories Management | VELORA Admin",
  description: "Manage VELORA product categories.",
};

export default function CategoriesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
