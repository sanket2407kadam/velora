
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account | VELORA",
  description: "Create your VELORA account and discover premium men's fashion.",
};

export default function RegisterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
