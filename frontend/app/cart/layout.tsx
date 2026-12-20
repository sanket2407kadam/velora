
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Bag | VELORA",
  description:
    "Review your selected VELORA menswear pieces and continue to checkout.",
};

export default function CartLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
