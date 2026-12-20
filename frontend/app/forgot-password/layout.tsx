
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Forgot Password | VELORA",
  description: "Reset your VELORA account password.",
};

export default function ForgotPasswordLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
