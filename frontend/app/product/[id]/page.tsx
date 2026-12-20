"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import "./globals.css";

const API_URL = "http://localhost:8080";

type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  discountPrice: number | null;
  imageUrl: string;
  color: string;
  size: string;
  stock: number;
  active: boolean;
};

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = Number(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [wishlist, setWishlist] = useState(false);

  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setQuantity(1);
        setAdded(false);
        setCartMessage("");

        const response = await fetch(
          `${API_URL}/api/products/${id}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Product not found");
        }

        const data: Product = await response.json();

        if (!data.active) {
          throw new Error("Product is unavailable");
        }

        setProduct(data);

        const saved: Product[] = JSON.parse(
          localStorage.getItem("veloraWishlist") || "[]"
        );

        setWishlist(
          saved.some((item) => item.id === data.id)
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(err);
        setError("Unable to load product details.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (Number.isInteger(id) && id > 0) {
      fetchProduct();
    } else {
      setError("Invalid product ID.");
      setLoading(false);
    }

    return () => controller.abort();
  }, [id]);

  // ADD TO BAG - BACKEND API
  async function addToCart() {
    if (!product || product.stock <= 0 || adding || added) {
      return;
    }

    const token = localStorage.getItem("veloraToken");

    if (!token) {
      router.push("/login");
      return;
    }

    setAdding(true);
    setCartMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/cart/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            productId: product.id,
            quantity: quantity,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        setCartMessage("Session expired. Please login again.");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to add product to bag.");
      }

      const data = await response.json();

      console.log("Cart updated:", data);

      setAdded(true);
      setCartMessage("Product added to your bag successfully.");

    } catch (err) {
      console.error("Add to cart error:", err);

      setCartMessage(
        "Unable to add product to bag. Please try again."
      );
    } finally {
      setAdding(false);
    }
  }

  // WISHLIST
  function toggleWishlist() {
    if (!product) return;

    const existingWishlist: Product[] = JSON.parse(
      localStorage.getItem("veloraWishlist") || "[]"
    );

    const exists = existingWishlist.some(
      (item) => item.id === product.id
    );

    const updatedWishlist = exists
      ? existingWishlist.filter(
          (item) => item.id !== product.id
        )
      : [...existingWishlist, product];

    localStorage.setItem(
      "veloraWishlist",
      JSON.stringify(updatedWishlist)
    );

    setWishlist(!exists);
  }

  if (loading) {
    return (
      <main className="product-not-found">
        <h1>Loading Product...</h1>
        <p>Please wait a moment.</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-not-found">
        <h1>Product Not Found</h1>
        <p>{error || "Product is unavailable."}</p>
        <Link href="/shop">BACK TO SHOP</Link>
      </main>
    );
  }

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const finalPrice = hasDiscount
    ? product.discountPrice!
    : product.price;

  return (
    <main className="velora-product">

      {/* Announcement */}
      <div className="product-announcement">
        COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹4,999
      </div>

      {/* Navbar */}
      <header className="product-navbar">

        <Link href="/" className="product-logo">
          VELORA<span>.</span>
        </Link>

        <nav>
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/about">Our Story</Link>
          <Link href="/contact">Contact</Link>
        </nav>

        <div className="product-nav-actions">
          <Link href="/account">Account</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/cart">Bag</Link>
        </div>

      </header>

      {/* Breadcrumb */}
      <div className="product-breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop">Shop</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      {/* Product Details */}
      <section className="product-details-container">

        <div className="product-gallery">

          <div className="product-main-image">
            <img
              src={product.imageUrl}
              alt={product.name}
            />

            <span className="product-image-label">
              {product.stock <= 0
                ? "OUT OF STOCK"
                : hasDiscount
                ? "SALE"
                : "VELORA"}
            </span>
          </div>

          <div className="product-image-caption">
            VELORA — MODERN MENSWEAR COLLECTION
          </div>

        </div>

        <div className="product-information">

          <p className="product-category">
            {product.category}
          </p>

          <h1>{product.name}</h1>

          <div className="product-rating">
            <p>Premium Collection</p>
          </div>

          <div className="product-price">

            ₹{finalPrice.toLocaleString("en-IN")}

            {hasDiscount && (
              <del
                style={{
                  color: "#888",
                  fontSize: "20px",
                  marginLeft: "12px",
                }}
              >
                ₹{product.price.toLocaleString("en-IN")}
              </del>
            )}

            <span>Inclusive of all taxes</span>

          </div>

          <div className="product-divider" />

          <p className="product-description">
            {product.description}
          </p>

          {/* Colour */}
          <div className="product-option">
            <div className="product-option-heading">
              <span>COLOUR</span>
              <span>{product.color}</span>
            </div>
          </div>

          {/* Size */}
          <div className="product-option">

            <div className="product-option-heading">
              <span>AVAILABLE SIZE</span>
            </div>

            <div className="product-sizes">
              <button
                className="size-option selected"
                type="button"
              >
                {product.size}
              </button>
            </div>

          </div>

          {/* Stock */}
          <div className="product-option">

            <div className="product-option-heading">
              <span>STOCK STATUS</span>
            </div>

            <p>
              {product.stock > 0
                ? `In Stock — ${product.stock} available`
                : "Out of Stock"}
            </p>

          </div>

          {/* Quantity */}
          <div className="product-option">

            <div className="product-option-heading">
              <span>QUANTITY</span>
            </div>

            <div className="product-quantity">

              <button
                disabled={quantity <= 1 || adding}
                onClick={() => {
                  setQuantity(Math.max(1, quantity - 1));
                  setAdded(false);
                  setCartMessage("");
                }}
                aria-label="Decrease quantity"
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                disabled={quantity >= product.stock || adding}
                onClick={() => {
                  setQuantity(
                    Math.min(product.stock, quantity + 1)
                  );
                  setAdded(false);
                  setCartMessage("");
                }}
                aria-label="Increase quantity"
              >
                +
              </button>

            </div>

          </div>

          {/* Add to Bag and Wishlist */}
          <div className="product-actions">

            <button
              className="add-cart-button"
              onClick={addToCart}
              disabled={product.stock <= 0 || added || adding}
            >
              {product.stock <= 0
                ? "OUT OF STOCK"
                : adding
                ? "ADDING..."
                : added
                ? "ADDED TO BAG ✓"
                : `ADD TO BAG — ₹${(
                    finalPrice * quantity
                  ).toLocaleString("en-IN")}`}
            </button>

            <button
              className={
                wishlist
                  ? "wishlist-button active"
                  : "wishlist-button"
              }
              onClick={toggleWishlist}
              aria-label="Toggle wishlist"
            >
              {wishlist ? "♥" : "♡"}
            </button>

          </div>

          {/* Cart Message - No View Bag Button */}
          {cartMessage && (
            <p
              role="status"
              style={{
                marginTop: "12px",
                fontSize: "14px",
                color: added ? "green" : "red",
              }}
            >
              {cartMessage}
            </p>
          )}

          <p className="product-cart-note">
            Complimentary packaging · Secure checkout · Easy returns
          </p>

          <div className="product-divider" />

          {/* Extra Details */}
          <div className="product-extra">

            <details open>
              <summary>PRODUCT DESCRIPTION</summary>
              <p>{product.description}</p>
            </details>

            <details>
              <summary>PRODUCT DETAILS</summary>
              <p>Category: {product.category}</p>
              <p>Colour: {product.color}</p>
              <p>Size: {product.size}</p>
            </details>

            <details>
              <summary>SHIPPING & RETURNS</summary>
              <p>
                Shipping availability and return eligibility
                will be confirmed during checkout.
              </p>
            </details>

          </div>

        </div>

      </section>

      {/* Brand Banner */}
      <section className="product-bottom-banner">

        <p>THE VELORA PHILOSOPHY</p>

        <h2>
          Style is temporary.
          <br />
          <span>Identity is timeless.</span>
        </h2>

        <Link href="/shop">
          EXPLORE MORE PRODUCTS ↗
        </Link>

      </section>

      {/* Footer */}
      <footer className="product-footer">

        <Link href="/" className="product-logo">
          VELORA<span>.</span>
        </Link>

        <p>Modern menswear. Timeless identity.</p>

        <div>
          <span>© 2026 VELORA. ALL RIGHTS RESERVED.</span>
          <span>DEVELOPED UNDER SK SOLUTION</span>
        </div>

      </footer>

    </main>
  );
}