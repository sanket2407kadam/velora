import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#171717] text-[#F5F0E8]">
      <div className="container-width grid gap-12 py-16 md:grid-cols-3">
        <div>
          <h2 className="text-3xl tracking-[0.2em]">VELORA</h2>
          <p className="mt-4 max-w-xs text-sm leading-7 text-white/60">
            Thoughtfully designed menswear. Timeless style, made for the modern man.
          </p>
        </div>
        <div>
          <h3 className="mb-5 text-lg">Explore</h3>
          <div className="flex flex-col gap-3 text-sm text-white/60">
            <Link href="/shop">Shop All</Link>
            <Link href="/category/clothing">Clothing</Link>
            <Link href="/category/accessories">Accessories</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-5 text-lg">Customer Care</h3>
          <div className="flex flex-col gap-3 text-sm text-white/60">
            <Link href="/login">My Account</Link>
            <Link href="/cart">Shopping Bag</Link>
            <a href="mailto:support@velora.example">Contact Us</a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/50">
        © {new Date().getFullYear()} VELORA. Developed under SK Solution.
      </div>
    </footer>
  );
}
