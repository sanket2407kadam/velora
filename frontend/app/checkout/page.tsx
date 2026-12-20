"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./globals.css";

const API_URL = "http://localhost:8080";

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

type CustomerDetails = {
  fullName: string;
  phone: string;
  address: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
};

type OrderResponse = {
  orderId: number;
  userEmail: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  orderDate: string;
};

const initialCustomer: CustomerDetails = {
  fullName: "",
  phone: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
};

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);

  const [customer, setCustomer] =
    useState<CustomerDetails>(initialCustomer);

  const [email, setEmail] = useState("");

  const [isLoaded, setIsLoaded] = useState(false);

  const [placingOrder, setPlacingOrder] = useState(false);

  const [orderPlaced, setOrderPlaced] = useState(false);

  const [orderId, setOrderId] = useState<number | null>(null);

  const [total, setTotal] = useState(0);

  const [paymentMessage, setPaymentMessage] = useState("");

  // Load cart from backend
  useEffect(() => {
    const loadCart = async () => {
      const token = localStorage.getItem("veloraToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/cart`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          setPaymentMessage("Session expired. Please login again.");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load shopping bag.");
        }

        const data: CartResponse = await response.json();

        setCart(data.items || []);
        setEmail(data.userEmail || "");
        setTotal(Number(data.totalAmount || 0));

      } catch (error) {
        setPaymentMessage(
          error instanceof Error
            ? error.message
            : "Failed to fetch cart."
        );
      } finally {
        setIsLoaded(true);
      }
    };

    loadCart();
  }, [router]);

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.total),
    0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Backend currently does not include shipping charges
  const shipping = 0;

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Place order using backend API
  async function placeOrder(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (placingOrder) return;

    setPaymentMessage("");

    if (cart.length === 0) {
      setPaymentMessage("Your shopping bag is empty.");
      return;
    }

    const token = localStorage.getItem("veloraToken");

    if (!token) {
      router.push("/login");
      return;
    }

    setPlacingOrder(true);

    try {
      const address = customer.landmark.trim()
        ? `${customer.address.trim()}, Landmark: ${customer.landmark.trim()}`
        : customer.address.trim();

      const orderRequest = {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        address: address,
        city: customer.city.trim(),
        state: customer.state.trim(),
        pincode: customer.pincode.trim(),
      };

      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(orderRequest),
        }
      );

      if (
        response.status === 401 ||
        response.status === 403
      ) {
        throw new Error(
          "Session expired. Please login again."
        );
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.detail ||
          errorData?.message ||
          `Order failed (${response.status}). Please try again.`
        );
      }

      const order: OrderResponse = await response.json();

      setOrderId(order.orderId);
      setTotal(Number(order.totalAmount));
      setCart([]);
      setOrderPlaced(true);

    } catch (error) {
      setPaymentMessage(
        error instanceof Error
          ? error.message
          : "Unable to place order."
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  // Loading
  if (!isLoaded) {
    return (
      <main className="velora-checkout">
        <div className="checkout-loading">
          LOADING CHECKOUT...
        </div>
      </main>
    );
  }

  // Order success
  if (orderPlaced) {
    return (
      <main className="velora-checkout">

        <header className="checkout-navbar">
          <a href="/" className="checkout-logo">
            VELORA<span>.</span>
          </a>

          <a href="/shop">
            CONTINUE SHOPPING
          </a>
        </header>

        <section className="checkout-success">

          <div className="checkout-success-icon">
            ✓
          </div>

          <p className="checkout-eyebrow">
            THANK YOU FOR CHOOSING VELORA
          </p>

          <h1>Your order is confirmed.</h1>

          <p className="checkout-success-description">
            Your order has been successfully placed.
            We look forward to delivering your selected pieces.
          </p>

          <div className="checkout-order-number">
            <span>YOUR ORDER NUMBER</span>

            <strong>
              VEL{orderId}
            </strong>
          </div>

          <div className="checkout-success-note">

            <strong>
              Payment method: Cash on Delivery
            </strong>

            <p>
              Total Amount: ₹{total.toLocaleString("en-IN")}
            </p>

            <p>
              Payment will be collected when your order
              is delivered.
            </p>

          </div>

          <a
            href="/shop"
            className="checkout-primary-button"
          >
            CONTINUE SHOPPING
          </a>

        </section>

        <footer className="checkout-footer">
          © 2026 VELORA. DEVELOPED UNDER SK SOLUTION.
        </footer>

      </main>
    );
  }

  // Empty cart or backend error
  if (cart.length === 0) {
    return (
      <main className="velora-checkout">

        <header className="checkout-navbar">
          <a href="/" className="checkout-logo">
            VELORA<span>.</span>
          </a>

          <a href="/shop">
            SHOP COLLECTION
          </a>
        </header>

        <section className="checkout-empty">

          <p className="checkout-eyebrow">
            YOUR VELORA SELECTION
          </p>

          <h1>
            {paymentMessage || "Your bag is empty."}
          </h1>

          <p>
            Add something to your bag before proceeding
            to checkout.
          </p>

          <a
            href="/shop"
            className="checkout-primary-button"
          >
            EXPLORE COLLECTION
          </a>

        </section>

        <footer className="checkout-footer">
          © 2026 VELORA. DEVELOPED UNDER SK SOLUTION.
        </footer>

      </main>
    );
  }

  return (
    <main className="velora-checkout">

      <div className="checkout-announcement">
        CASH ON DELIVERY AVAILABLE
      </div>

      <header className="checkout-navbar">

        <a href="/" className="checkout-logo">
          VELORA<span>.</span>
        </a>

        <nav>
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/cart">Back to Bag</a>
        </nav>

        <span className="checkout-secure">
          ◇ SECURE CHECKOUT
        </span>

      </header>

      <div className="checkout-breadcrumb">
        <a href="/">Home</a>
        <span>/</span>
        <a href="/cart">Shopping Bag</a>
        <span>/</span>
        <span>Checkout</span>
      </div>

      <section className="checkout-container">

        <div className="checkout-heading">

          <p className="checkout-eyebrow">
            ALMOST YOURS
          </p>

          <h1>Checkout</h1>

          <p>
            Complete your details to place your order.
          </p>

        </div>

        <form
          className="checkout-layout"
          onSubmit={placeOrder}
        >

          <div className="checkout-form-column">

            {/* Contact Information */}

            <section className="checkout-section">

              <div className="checkout-section-heading">
                <span>01</span>
                <h2>CONTACT INFORMATION</h2>
              </div>

              <div className="checkout-fields">

                <div className="checkout-field full">

                  <label htmlFor="fullName">
                    FULL NAME *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    value={customer.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    minLength={3}
                    maxLength={80}
                  />

                </div>

                <div className="checkout-field">

                  <label htmlFor="email">
                    EMAIL ADDRESS
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    readOnly
                  />

                </div>

                <div className="checkout-field">

                  <label htmlFor="phone">
                    MOBILE NUMBER *
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={customer.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    autoComplete="tel"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    required
                  />

                </div>

              </div>

            </section>

            {/* Delivery Address */}

            <section className="checkout-section">

              <div className="checkout-section-heading">
                <span>02</span>
                <h2>DELIVERY ADDRESS</h2>
              </div>

              <div className="checkout-fields">

                <div className="checkout-field full">

                  <label htmlFor="address">
                    HOUSE / STREET ADDRESS *
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    value={customer.address}
                    onChange={handleChange}
                    placeholder="House number, building, street and area"
                    autoComplete="street-address"
                    rows={3}
                    required
                    maxLength={250}
                  />

                </div>

                <div className="checkout-field full">

                  <label htmlFor="landmark">
                    LANDMARK (OPTIONAL)
                  </label>

                  <input
                    id="landmark"
                    name="landmark"
                    value={customer.landmark}
                    onChange={handleChange}
                    placeholder="Nearby landmark"
                    maxLength={100}
                  />

                </div>

                <div className="checkout-field">

                  <label htmlFor="city">
                    CITY *
                  </label>

                  <input
                    id="city"
                    name="city"
                    value={customer.city}
                    onChange={handleChange}
                    placeholder="Your city"
                    autoComplete="address-level2"
                    required
                  />

                </div>

                <div className="checkout-field">

                  <label htmlFor="state">
                    STATE *
                  </label>

                  <select
                    id="state"
                    name="state"
                    value={customer.state}
                    onChange={handleChange}
                    autoComplete="address-level1"
                    required
                  >
                    <option value="">Select state</option>
                    <option>Maharashtra</option>
                    <option>Gujarat</option>
                    <option>Goa</option>
                    <option>Karnataka</option>
                    <option>Delhi</option>
                    <option>Rajasthan</option>
                    <option>Madhya Pradesh</option>
                    <option>Uttar Pradesh</option>
                    <option>West Bengal</option>
                    <option>Tamil Nadu</option>
                    <option>Telangana</option>
                    <option>Kerala</option>
                    <option>Punjab</option>
                    <option>Haryana</option>
                    <option>Bihar</option>
                    <option>Odisha</option>
                    <option>Assam</option>
                    <option>Andhra Pradesh</option>
                    <option>Chhattisgarh</option>
                    <option>Jharkhand</option>
                    <option>Himachal Pradesh</option>
                    <option>Uttarakhand</option>
                    <option>Arunachal Pradesh</option>
                    <option>Manipur</option>
                    <option>Meghalaya</option>
                    <option>Mizoram</option>
                    <option>Nagaland</option>
                    <option>Sikkim</option>
                    <option>Tripura</option>
                    <option>Chandigarh</option>
                    <option>Puducherry</option>
                    <option>Jammu and Kashmir</option>
                    <option>Ladakh</option>
                    <option>Andaman and Nicobar Islands</option>
                    <option>Lakshadweep</option>
                    <option>Dadra and Nagar Haveli and Daman and Diu</option>
                  </select>

                </div>

                <div className="checkout-field">

                  <label htmlFor="pincode">
                    PIN CODE *
                  </label>

                  <input
                    id="pincode"
                    name="pincode"
                    value={customer.pincode}
                    onChange={handleChange}
                    placeholder="6-digit PIN code"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                  />

                </div>

              </div>

            </section>

            {/* Payment Method */}

            <section className="checkout-section">

              <div className="checkout-section-heading">
                <span>03</span>
                <h2>PAYMENT METHOD</h2>
              </div>

              <div className="checkout-payment-options">

                <label className="checkout-payment-option selected">

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked
                    readOnly
                  />

                  <span className="checkout-radio" />

                  <span className="checkout-payment-content">
                    <strong>Cash on Delivery</strong>
                    <small>
                      Pay when your order arrives.
                    </small>
                  </span>

                  <span className="checkout-payment-tag">
                    COD
                  </span>

                </label>

                <label
                  className="checkout-payment-option"
                  style={{
                    opacity: 0.5,
                    cursor: "not-allowed",
                  }}
                >

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="RAZORPAY"
                    disabled
                  />

                  <span className="checkout-radio" />

                  <span className="checkout-payment-content">
                    <strong>Pay Online</strong>
                    <small>
                      Coming soon
                    </small>
                  </span>

                  <span className="checkout-payment-tag">
                    RAZORPAY
                  </span>

                </label>

              </div>

              {paymentMessage && (
                <p className="checkout-error" role="alert">
                  {paymentMessage}
                </p>
              )}

            </section>

            <button
              type="submit"
              className="checkout-place-order"
              disabled={placingOrder}
            >
              {placingOrder
                ? "PLACING ORDER..."
                : "PLACE COD ORDER →"}
            </button>

            <p className="checkout-terms">
              By placing your order, you agree to our
              terms and conditions and privacy policy.
            </p>

          </div>

          {/* Order Summary */}

          <aside className="checkout-summary">

            <h2>YOUR ORDER</h2>

            <p className="checkout-summary-count">
              {totalItems} ITEMS
            </p>

            <div className="checkout-summary-products">

              {cart.map((item) => (
                <div
                  className="checkout-summary-product"
                  key={item.id}
                >

                  <div className="checkout-summary-image">

                    <img
                      src={item.imageUrl}
                      alt={item.name}
                    />

                    <span>{item.quantity}</span>

                  </div>

                  <div className="checkout-summary-product-info">

                    <h3>{item.name}</h3>

                    <p>Size: {item.size}</p>

                    <p>Color: {item.color}</p>

                    <p>
                      ₹{Number(item.total).toLocaleString("en-IN")}
                    </p>

                  </div>

                </div>
              ))}

            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>Subtotal</span>

              <strong>
                ₹{subtotal.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="checkout-summary-row">
              <span>Shipping</span>
              <strong>FREE</strong>
            </div>

            <div className="checkout-summary-row">
              <span>Payment Method</span>
              <strong>COD</strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-total">

              <span>Total</span>

              <strong>
                ₹{total.toLocaleString("en-IN")}
              </strong>

            </div>

            <p className="checkout-summary-tax">
              Inclusive of applicable taxes.
            </p>

            <div className="checkout-summary-promo">
              <span>✦</span>
              Cash on Delivery available.
            </div>

            <a
              href="/cart"
              className="checkout-edit-cart"
            >
              ← EDIT YOUR BAG
            </a>

          </aside>

        </form>

      </section>

      <footer className="checkout-footer">

        <a href="/" className="checkout-logo">
          VELORA<span>.</span>
        </a>

        <p>Modern menswear. Timeless identity.</p>

        <div>
          <span>
            © 2026 VELORA. ALL RIGHTS RESERVED.
          </span>

          <span>
            DEVELOPED UNDER SK SOLUTION
          </span>
        </div>

      </footer>

    </main>
  );
}