
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | VELORA",
  description:
    "Discover the vision, philosophy and story behind VELORA premium menswear.",
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
