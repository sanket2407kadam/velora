
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | VELORA",
  description:
    "Get in touch with VELORA for shopping assistance, product enquiries and customer support.",
};

export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
