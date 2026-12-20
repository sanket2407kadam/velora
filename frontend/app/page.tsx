"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type LoggedInUser = {
  name: string;
  email: string;
  role?: string;
};

const collections = [
  {
    title: "Everyday Essentials",
    subtitle: "Refined everyday dressing",
    image:
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=900&q=85",
  },
  {
    title: "Modern Formalwear",
    subtitle: "Made for every occasion",
    image:
      "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=900&q=85",
  },
  {
    title: "Premium Casuals",
    subtitle: "Effortless sophistication",
    image:
      "https://images.unsplash.com/photo-1618354691229-88d47f285158?w=900&q=85",
  },
];

const products = [
  {
    name: "The Classic Black Shirt",
    category: "PREMIUM SHIRTS",
    price: "₹2,499",
    image:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=700&q=85",
  },
  {
    name: "Essential Beige Jacket",
    category: "OUTERWEAR",
    price: "₹4,299",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&q=85",
  },
  {
    name: "Modern White Shirt",
    category: "EVERYDAY ESSENTIALS",
    price: "₹1,999",
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=700&q=85",
  },
  {
    name: "Tailored Formal Blazer",
    category: "MODERN FORMALWEAR",
    price: "₹5,999",
    image:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=700&q=85",
  },
];

export default function Home() {
  const pathname = usePathname();

  const [user, setUser] =
    useState<LoggedInUser | null>(null);

  const [bagCount, setBagCount] = useState(0);

  useEffect(() => {
    const storedUser =
      localStorage.getItem("veloraUser");

    const token =
      localStorage.getItem("veloraToken");

    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("veloraUser");
      }
    }

    async function loadCart() {
      if (!token) {
        setBagCount(0);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:8080/api/cart",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          setBagCount(0);
          return;
        }

        const data = await response.json();

        setBagCount(Number(data.totalItems || 0));
      } catch (error) {
        console.error("Cart loading error:", error);
      }
    }

    loadCart();
  }, []);

  return (
    <main>
      {/* ANNOUNCEMENT BAR */}

      <div className="announcement">
        COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹2,999
      </div>

      {/* MAIN NAVBAR */}

      <header className="navbar">

        <Link href="/" className="logo">
          VELORA<span>.</span>
        </Link>

        <nav className="nav-links">

          <Link
            href="/"
            className={pathname === "/" ? "nav-active" : ""}
          >
            Home
          </Link>

          <Link href="/shop">
            Shop All
          </Link>

          <Link href="/about">
            About
          </Link>

          <Link href="/contact">
            Contact
          </Link>

        </nav>

        <div className="nav-actions">

          <Link href={user ? "/account" : "/login"}>
            {user ? `Hi, ${user.name}` : "Account"}
          </Link>

          <Link href="/cart">
            Bag ({bagCount})
          </Link>

        </div>

      </header>

      {/* HERO SECTION */}

      <section className="hero">

        <img
          className="hero-background"
          src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=2200&q=90"
          alt="VELORA premium men's tailored fashion"
        />

        <div className="hero-overlay"></div>

        <div className="hero-content">

          <p className="eyebrow">
            THE NEW STANDARD OF MENSWEAR
          </p>

          <h1>
            OWN YOUR
            <br />
            IDENTITY<span>.</span>
          </h1>

          <p className="hero-description">
            Timeless style. Modern attitude.
            <br />
            Discover a wardrobe that speaks for you.
          </p>

          <Link href="/shop" className="primary-btn">
            EXPLORE COLLECTION <span>↗</span>
          </Link>

        </div>

        <div className="hero-bottom">

          <span>
            01 — THE SIGNATURE COLLECTION
          </span>

          <span>
            DESIGNED FOR THE MODERN MAN
          </span>

        </div>

        <div className="hero-index">
          VELORA — 2026
        </div>

      </section>

      {/* BRAND INTRO */}

      <section className="intro-section">

        <p className="eyebrow">
          BEYOND THE ORDINARY
        </p>

        <h2>
          Not just what you wear.
          <br />
          It's <span>who you become.</span>
        </h2>

        <p className="intro-description">
          VELORA brings together timeless craftsmanship
          and contemporary design to create menswear
          that feels effortlessly confident.
        </p>

      </section>

      {/* COLLECTIONS */}

      <section className="section collection-section">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              CURATED FOR YOU
            </p>

            <h2>Explore Collections</h2>

          </div>

          <Link href="/shop" className="text-link">
            VIEW ALL COLLECTIONS ↗
          </Link>

        </div>

        <div className="collection-grid">

          {collections.map((item) => (

            <Link
              href="/shop"
              className="collection-card"
              key={item.title}
            >

              <div className="collection-image">

                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                />

                <span className="collection-view">
                  EXPLORE ↗
                </span>

              </div>

              <div className="collection-info">

                <div>

                  <h3>{item.title}</h3>

                  <p>{item.subtitle}</p>

                </div>

                <span className="card-arrow">
                  ↗
                </span>

              </div>

            </Link>

          ))}

        </div>

      </section>

      {/* NEW ARRIVALS */}

      <section className="section products-section">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              THE LATEST EDIT
            </p>

            <h2>New Arrivals</h2>

          </div>

          <Link href="/shop" className="text-link">
            SHOP ALL PRODUCTS ↗
          </Link>

        </div>

        <div className="product-grid">

          {products.map((product) => (

            <Link
              href="/shop"
              className="product-card"
              key={product.name}
            >

              <div className="product-image">

                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                />

                <span className="product-label">
                  NEW ARRIVAL
                </span>

                <span className="quick-view">
                  VIEW PRODUCT ↗
                </span>

              </div>

              <div className="product-info">

                <div>

                  <p className="product-category">
                    {product.category}
                  </p>

                  <h3>{product.name}</h3>

                </div>

                <p className="product-price">
                  {product.price}
                </p>

              </div>

            </Link>

          ))}

        </div>

      </section>

      {/* BRAND STORY */}

      <section className="statement-section">

        <img
          src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1800&q=90"
          alt="The VELORA fashion philosophy"
          loading="lazy"
        />

        <div className="statement-overlay"></div>

        <div className="statement-content">

          <p className="eyebrow">
            THE VELORA PHILOSOPHY
          </p>

          <h2>
            Simplicity is the
            <br />
            ultimate sophistication.
          </h2>

          <Link href="/about" className="outline-btn">
            DISCOVER OUR STORY ↗
          </Link>

        </div>

      </section>

      {/* CONTACT SECTION */}

      <section className="newsletter-section">

        <p className="eyebrow">
          STAY IN THE LOOP
        </p>

        <h2>Get the VELORA edit.</h2>

        <p>
          Be the first to discover new collections,
          exclusive releases and more.
        </p>

        <Link href="/contact" className="primary-btn">
          CONTACT US ↗
        </Link>

      </section>

      {/* FOOTER */}

      <footer className="footer">

        <div className="footer-main">

          <div className="footer-brand">

            <Link href="/" className="logo">
              VELORA<span>.</span>
            </Link>

            <p>
              Modern menswear.
              <br />
              Timeless identity.
            </p>

          </div>

          <div className="footer-column">

            <h4>EXPLORE</h4>

            <Link href="/">Home</Link>

            <Link href="/shop">Shop All</Link>

            <Link href="/about">About</Link>

          </div>

          <div className="footer-column">

            <h4>ACCOUNT</h4>

            <Link href="/account">
              My Account
            </Link>

            <Link href="/cart">
              Shopping Bag
            </Link>

          </div>

          <div className="footer-column">

            <h4>SUPPORT</h4>

            <Link href="/contact">
              Contact Us
            </Link>

          </div>

        </div>

        <div className="footer-bottom">

          <p>
            © 2026 VELORA. ALL RIGHTS RESERVED.
          </p>

          <p>
            DEVELOPED UNDER SK SOLUTION
          </p>

        </div>

      </footer>

    </main>
  );
}