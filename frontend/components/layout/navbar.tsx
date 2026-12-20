"use client";

import Link from "next/link";
import { Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5DED3] bg-[#FCFAF6]/95 backdrop-blur">
      <div className="container-width flex h-20 items-center justify-between">
        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className="hidden items-center gap-8 text-xs tracking-[0.15em] md:flex">
          <Link href="/shop" className="hover:text-[#B69A75]">SHOP ALL</Link>
          <Link href="/category/clothing" className="hover:text-[#B69A75]">CLOTHING</Link>
          <Link href="/category/accessories" className="hover:text-[#B69A75]">ACCESSORIES</Link>
        </nav>

        <Link href="/" className="absolute left-1/2 -translate-x-1/2 text-3xl font-semibold tracking-[0.24em]">
          VELORA
        </Link>

        <div className="flex items-center gap-5">
          <Link href="/shop" aria-label="Search"><Search size={19} /></Link>
          <Link href="/login" aria-label="Account"><UserRound size={19} /></Link>
          <Link href="/cart" aria-label="Shopping bag"><ShoppingBag size={19} /></Link>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-5 border-t border-[#E5DED3] bg-[#FCFAF6] px-6 py-6 text-sm tracking-widest md:hidden">
          <Link onClick={() => setOpen(false)} href="/shop">SHOP ALL</Link>
          <Link onClick={() => setOpen(false)} href="/category/clothing">CLOTHING</Link>
          <Link onClick={() => setOpen(false)} href="/category/accessories">ACCESSORIES</Link>
          <Link onClick={() => setOpen(false)} href="/login">MY ACCOUNT</Link>
        </nav>
      )}
    </header>
  );
}
