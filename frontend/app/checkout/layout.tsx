
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout | VELORA",
  description:
    "Complete your VELORA order with secure checkout and convenient payment options.",
};

export default function CheckoutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
