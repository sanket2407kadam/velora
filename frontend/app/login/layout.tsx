
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | VELORA",
  description: "Sign in to your VELORA account and explore premium men's fashion.",
};

export default function LoginLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
