"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./globals.css";

type CartItem = {
  id: number;
  productId: number;
  name: string;
  price: number;
  imageUrl: string;
  size: string;
  color: string;
  quantity: number;
  total: number;
};

type CartResponse = {
  cartId: number;
  userEmail: string;
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
};

const API_URL = "http://localhost:8080";

const FREE_SHIPPING_LIMIT = 4999;
const SHIPPING_CHARGE = 99;

export default function CartPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");

  // Get JWT Token
  function getToken() {
    return localStorage.getItem("veloraToken");
  }

  // Authentication Headers
  function getHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    };
  }

  // Fetch Cart From Backend
  async function fetchCart() {
    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        method: "GET",
        headers: getHeaders(),
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        setError("Session expired. Please login again.");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch cart");
      }

      const data: CartResponse = await response.json();

      setCart(data.items || []);
      setError("");
    } catch (err) {
      console.error("Cart fetch error:", err);
      setError("Unable to load your cart. Please try again.");
    } finally {
      setIsLoaded(true);
    }
  }

  useEffect(() => {
    fetchCart();
  }, []);

  // Update Quantity
  async function updateQuantity(
    itemId: number,
    newQuantity: number
  ) {
    if (newQuantity < 1 || newQuantity > 10 || isUpdating) {
      return;
    }

    setIsUpdating(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/cart/${itemId}?quantity=${newQuantity}`,
        {
          method: "PUT",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update quantity");
      }

      await fetchCart();
    } catch (err) {
      console.error("Quantity update error:", err);
      setError("Unable to update quantity.");
    } finally {
      setIsUpdating(false);
    }
  }

  // Remove Product
  async function removeItem(itemId: number) {
    if (isUpdating) return;

    setIsUpdating(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/cart/${itemId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to remove item");
      }

      await fetchCart();
    } catch (err) {
      console.error("Remove item error:", err);
      setError("Unable to remove product.");
    } finally {
      setIsUpdating(false);
    }
  }

  // Clear Entire Cart
  async function clearCart() {
    if (isUpdating) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear your shopping bag?"
    );

    if (!confirmed) return;

    setIsUpdating(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to clear cart");
      }

      await fetchCart();
    } catch (err) {
      console.error("Clear cart error:", err);
      setError("Unable to clear your shopping bag.");
    } finally {
      setIsUpdating(false);
    }
  }

  // Cart Calculations
  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.total),
    0
  );

  const shipping =
    cart.length === 0 || subtotal >= FREE_SHIPPING_LIMIT
      ? 0
      : SHIPPING_CHARGE;

  const total = subtotal + shipping;

  if (!isLoaded) {
    return (
      <main className="velora-cart">
        <div className="cart-loading">
          LOADING YOUR BAG...
        </div>
      </main>
    );
  }

  return (
    <main className="velora-cart">

      {/* Announcement */}
      <div className="cart-announcement">
        COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹4,999
      </div>

      {/* Navbar */}
      <header className="cart-navbar">

        <a href="/" className="cart-logo">
          VELORA<span>.</span>
        </a>

        <nav className="cart-nav-links">
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/about">Our Story</a>
          <a href="/contact">Contact</a>
        </nav>

        <div className="cart-nav-actions">
          <a href="/login">Account</a>
          <a href="/wishlist">Wishlist</a>

          <a href="/cart" className="cart-nav-active">
            Bag ({totalItems})
          </a>
        </div>

      </header>

      {/* Breadcrumb */}
      <div className="cart-breadcrumb">
        <a href="/">Home</a>
        <span>/</span>
        <span>Shopping Bag</span>
      </div>

      {/* Cart Heading */}
      <section className="cart-page-container">

        <div className="cart-heading">

          <div>
            <p className="cart-eyebrow">
              YOUR VELORA SELECTION
            </p>

            <h1>Shopping Bag</h1>

            <p>
              Review your selected pieces before checkout.
            </p>
          </div>

          <span className="cart-item-count">
            {totalItems} ITEMS
          </span>

        </div>

        {/* Error Message */}
        {error && (
          <div className="cart-shipping-message">
            <p>{error}</p>

            <button
              onClick={() => router.push("/login")}
            >
              LOGIN
            </button>

            <button onClick={fetchCart}>
              RETRY
            </button>
          </div>
        )}

        {cart.length === 0 ? (

          /* Empty Cart */
          <div className="cart-empty">

            <div className="cart-empty-icon">♡</div>

            <p className="cart-eyebrow">
              YOUR BAG IS WAITING
            </p>

            <h2>Nothing here, yet.</h2>

            <p>
              Discover timeless essentials and find something
              that feels distinctly yours.
            </p>

            <a href="/shop" className="cart-primary-button">
              EXPLORE COLLECTION
            </a>

          </div>

        ) : (

          /* Cart Content */
          <div className="cart-layout">

            <section className="cart-items-section">

              <div className="cart-items-header">

                <h2>YOUR ITEMS ({cart.length})</h2>

                <button
                  onClick={clearCart}
                  disabled={isUpdating}
                >
                  CLEAR BAG
                </button>

              </div>

              {cart.map((item) => (

                <article
                  className="cart-item"
                  key={item.id}
                >

                  <a
                    href={`/product/${item.productId}`}
                    className="cart-item-image"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                    />
                  </a>

                  <div className="cart-item-details">

                    <div className="cart-item-top">

                      <div>
                        <p className="cart-item-category">
                          VELORA COLLECTION
                        </p>

                        <h3>{item.name}</h3>
                      </div>

                      <strong className="cart-item-price">
                        ₹{Number(item.total).toLocaleString("en-IN")}
                      </strong>

                    </div>

                    <div className="cart-item-options">

                      <span>
                        Size: <strong>{item.size}</strong>
                      </span>

                      <span className="cart-color-info">
                        Colour: <strong>{item.color}</strong>

                        <span
                          className="cart-color-dot"
                          style={{
                            backgroundColor: item.color,
                          }}
                        />
                      </span>

                    </div>

                    <div className="cart-item-bottom">

                      <div className="cart-quantity">

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity - 1
                            )
                          }
                          disabled={
                            isUpdating || item.quantity <= 1
                          }
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity + 1
                            )
                          }
                          disabled={
                            isUpdating || item.quantity >= 10
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>

                      </div>

                      <button
                        className="cart-remove"
                        onClick={() => removeItem(item.id)}
                        disabled={isUpdating}
                      >
                        REMOVE
                      </button>

                    </div>

                  </div>

                </article>

              ))}

              <a href="/shop" className="cart-continue-link">
                ← CONTINUE SHOPPING
              </a>

            </section>

            {/* Order Summary */}
            <aside className="cart-summary">

              <h2>ORDER SUMMARY</h2>

              <div className="cart-summary-row">
                <span>Subtotal</span>

                <strong>
                  ₹{subtotal.toLocaleString("en-IN")}
                </strong>
              </div>

              <div className="cart-summary-row">
                <span>Shipping</span>

                <strong>
                  {shipping === 0
                    ? "FREE"
                    : `₹${shipping.toLocaleString("en-IN")}`}
                </strong>
              </div>

              {subtotal < FREE_SHIPPING_LIMIT && (
                <div className="cart-shipping-message">
                  Add ₹
                  {(FREE_SHIPPING_LIMIT - subtotal).toLocaleString(
                    "en-IN"
                  )}
                  {" "}more to unlock complimentary shipping.
                </div>
              )}

              {subtotal >= FREE_SHIPPING_LIMIT && (
                <div className="cart-free-shipping">
                  Complimentary shipping unlocked!
                </div>
              )}

              <div className="cart-summary-divider" />

              <div className="cart-total-row">
                <span>Estimated Total</span>

                <strong>
                  ₹{total.toLocaleString("en-IN")}
                </strong>
              </div>

              <p className="cart-tax-note">
                Inclusive of applicable taxes.
              </p>

              <a
                href="/checkout"
                className="cart-checkout-button"
              >
                PROCEED TO CHECKOUT →
              </a>

              <div className="cart-payment-note">
                <span>◇</span>
                <p>Secure checkout experience</p>
              </div>

              <div className="cart-summary-footer">
                <p>NEED ASSISTANCE?</p>

                <a href="/contact">
                  CONTACT OUR TEAM ↗
                </a>
              </div>

            </aside>

          </div>

        )}

      </section>

      {/* Brand Banner */}
      <section className="cart-brand-banner">

        <p>THE VELORA PHILOSOPHY</p>

        <h2>
          Less, but better.
          <br />
          <span>Always timeless.</span>
        </h2>

        <a href="/shop">
          DISCOVER THE COLLECTION ↗
        </a>

      </section>

      {/* Footer */}
      <footer className="cart-footer">

        <a href="/" className="cart-logo">
          VELORA<span>.</span>
        </a>

        <p>Modern menswear. Timeless identity.</p>

        <div className="cart-footer-bottom">
          <span>© 2026 VELORA. ALL RIGHTS RESERVED.</span>
          <span>DEVELOPED UNDER SK SOLUTION</span>
        </div>

      </footer>

    </main>
  );
}