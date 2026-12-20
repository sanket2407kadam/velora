
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "./globals.css";

const API_URL = "http://localhost:8080";

type Product = {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  discountPrice: number | null;
  imageUrl: string;
  color: string;
  size: string;
  stock: number;
  active: boolean;
  createdAt: string;
};

type LoggedInUser = {
  name: string;
  email: string;
  role?: string;
};

function getPrice(product: Product) {
  if (
    product.discountPrice !== null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }

  return product.price;
}

function formatCategory(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [bagCount, setBagCount] = useState(0);

  // FETCH PRODUCTS
  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/products`, {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data: Product[] = await response.json();

      setProducts(data.filter((product) => product.active));
    } catch (error) {
      console.error("Product fetch error:", error);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  // LOGIN USER AND BAG COUNT
  useEffect(() => {
    const storedUser = localStorage.getItem("veloraUser");
    const token = localStorage.getItem("veloraToken");

    if (!token) {
      setUser(null);
      setBagCount(0);
      return;
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }

    async function loadCart() {
      try {
        const response = await fetch(`${API_URL}/api/cart`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (!response.ok) {
          setBagCount(0);
          return;
        }

        const data = await response.json();
        setBagCount(Number(data.totalItems || 0));
      } catch (error) {
        console.error("Cart loading error:", error);
        setBagCount(0);
      }
    }

    loadCart();
  }, []);

  // DYNAMIC CATEGORIES
  const categories = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(products.map((product) => product.category))
      ),
    ];
  }, [products]);

  // SEARCH, FILTER AND SORT
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesPrice =
        maxPrice === "all" ||
        getPrice(product) <= Number(maxPrice);

      return matchesCategory && matchesSearch && matchesPrice;
    });

    if (sort === "low-high") {
      result = [...result].sort(
        (a, b) => getPrice(a) - getPrice(b)
      );
    }

    if (sort === "high-low") {
      result = [...result].sort(
        (a, b) => getPrice(b) - getPrice(a)
      );
    }

    if (sort === "name") {
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    return result;
  }, [products, category, search, sort, maxPrice]);

  // RESET FILTERS
  function resetFilters() {
    setCategory("All");
    setSearch("");
    setSort("featured");
    setMaxPrice("all");
  }

  return (
    <main className="velora-shop">

      {/* ANNOUNCEMENT BAR */}
      <div className="announcement">
        COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹2,999
      </div>

      {/* NAVBAR */}
      <header className="navbar">
        <Link href="/" className="logo">
          VELORA<span>.</span>
        </Link>

        <nav className="nav-links">
          <Link href="/">Home</Link>

          <Link href="/shop" className="nav-active">
            Shop All
          </Link>

          <Link href="/about">About</Link>

          <Link href="/contact">Contact</Link>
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

      {/* SHOP SECTION */}
      <section className="shop-container">

        {/* SHOP HEADING */}
        <div className="shop-heading">
          <div>
            <p className="shop-eyebrow">
              EXPLORE VELORA
            </p>

            <h2>Shop All</h2>

            <p>
              Discover timeless essentials and modern classics.
            </p>
          </div>

          <span className="shop-count">
            {filteredProducts.length} PRODUCTS
          </span>
        </div>

        {/* SEARCH AND SORT */}
        <div className="shop-toolbar">
          <div className="shop-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="shop-sort">
            <label htmlFor="shop-sort">
              SORT BY
            </label>

            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* CATEGORY BUTTONS */}
        <div className="shop-category-list">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={
                category === item
                  ? "shop-category active"
                  : "shop-category"
              }
            >
              {item === "All" ? "All" : formatCategory(item)}
            </button>
          ))}
        </div>

        {/* PRODUCTS AND SIDEBAR */}
        <div className="shop-content">

          {/* FILTER SIDEBAR */}
          <aside className="shop-sidebar">
            <h3>FILTER BY PRICE</h3>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            >
              <option value="all">All Prices</option>
              <option value="1500">Under ₹1,500</option>
              <option value="2500">Under ₹2,500</option>
              <option value="4000">Under ₹4,000</option>
              <option value="6000">Under ₹6,000</option>
            </select>

            <h3 className="shop-sidebar-title">
              CATEGORIES
            </h3>

            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={
                  category === item
                    ? "shop-side-category selected"
                    : "shop-side-category"
                }
                onClick={() => setCategory(item)}
              >
                {item === "All" ? "All" : formatCategory(item)}

                <span>
                  {item === "All"
                    ? products.length
                    : products.filter(
                        (p) => p.category === item
                      ).length}
                </span>
              </button>
            ))}

            <button
              type="button"
              className="shop-clear"
              onClick={resetFilters}
            >
              CLEAR ALL FILTERS
            </button>
          </aside>

          {/* PRODUCT RESULTS */}
          <div className="shop-results">
            {loading ? (
              <div className="shop-empty">
                <h3>Loading products...</h3>
                <p>Please wait a moment.</p>
              </div>
            ) : error ? (
              <div className="shop-empty">
                <h3>Something went wrong</h3>
                <p>{error}</p>

                <button
                  type="button"
                  onClick={fetchProducts}
                >
                  TRY AGAIN
                </button>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="shop-grid">
                {filteredProducts.map((product) => (
                  <Link
                    href={`/product/${product.id}`}
                    className="shop-card"
                    key={product.id}
                  >
                    <div className="shop-card-image">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                      />

                      {product.stock <= 0 ? (
                        <span className="shop-label">
                          OUT OF STOCK
                        </span>
                      ) : getPrice(product) < product.price ? (
                        <span className="shop-label">
                          SALE
                        </span>
                      ) : (
                        <span className="shop-label">
                          VELORA
                        </span>
                      )}
                    </div>

                    <div className="shop-card-info">
                      <p>
                        {formatCategory(product.category)}
                      </p>

                      <h3>{product.name}</h3>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <strong>
                          ₹{getPrice(product).toLocaleString("en-IN")}
                        </strong>

                        {getPrice(product) < product.price && (
                          <del
                            style={{
                              color: "#888",
                              fontSize: "14px",
                            }}
                          >
                            ₹{product.price.toLocaleString("en-IN")}
                          </del>
                        )}
                      </div>

                      <p>
                        {product.stock > 0
                          ? "In Stock"
                          : "Out of Stock"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="shop-empty">
                <h3>No products found</h3>

                <p>
                  Try changing your search or filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                >
                  CLEAR FILTERS
                </button>
              </div>
            )}
          </div>
        </div>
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

            <Link href={user ? "/account" : "/login"}>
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
