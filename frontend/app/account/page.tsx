"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "./globals.css";

const API_URL = "http://localhost:8080";

type User = {
  id?: number;
  name: string;
  email: string;
  phone?: string;
  role?: string;
};

type ProfileResponse = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
};

type OrderItem = {
  id: number;
  name: string;
  image?: string;
  imageUrl?: string;
  price: number;
  size?: string;
  color?: string;
  quantity: number;
};

type Order = {
  orderId: string | number;
  items: OrderItem[];
  total?: number;
  totalAmount?: number;
  subtotal?: number;
  shipping?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  orderStatus?: string;
  status?: string;
  date?: string;
  orderDate?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
    address?: string;
    landmark?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
};

async function getApiError(response: Response): Promise<string> {
  try {
    const data = await response.json();
    return data.message || data.error || `API error: ${response.status}`;
  } catch {
    return `API error: ${response.status}`;
  }
}

const formatPrice = (price: number = 0) =>
  `₹${Number(price).toLocaleString("en-IN")}`;

const formatDate = (date?: string) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getStatus = (order: Order) =>
  order.orderStatus || order.status || "Pending";

const getTotal = (order: Order) =>
  order.totalAmount ?? order.total ?? 0;

const normalizeStatus = (status: string) =>
  status.toLowerCase().replace(/[\s_-]/g, "");

const trackingSteps = [
  "Placed",
  "Confirmed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

function getTrackingIndex(status: string) {
  switch (normalizeStatus(status)) {
    case "pending":
    case "placed":
    case "ordered":
      return 0;

    case "confirmed":
    case "processing":
      return 1;

    case "shipped":
      return 2;

    case "outfordelivery":
      return 3;

    case "delivered":
      return 4;

    default:
      return -1;
  }
}

function OrderTracking({ status }: { status: string }) {
  const current = getTrackingIndex(status);

  const cancelled = ["cancelled", "canceled"].includes(
    normalizeStatus(status)
  );

  return (
    <section className="account-tracking">
      <h3>Order Tracking</h3>

      {cancelled ? (
        <p className="account-cancelled">
          This order has been cancelled.
        </p>
      ) : current < 0 ? (
        <p>Current status: {status}</p>
      ) : (
        <>
          <div className="account-tracking-steps">
            {trackingSteps.map((step, index) => (
              <div
                key={step}
                className={`account-track-step ${
                  index <= current ? "completed" : ""
                }`}
              >
                <span className="account-track-dot">
                  {index <= current ? "✓" : index + 1}
                </span>

                <span>{step}</span>
              </div>
            ))}
          </div>

          <p className="account-track-message">
            Current status: <strong>{status}</strong>
          </p>
        </>
      )}
    </section>
  );
}

export default function AccountPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [editing, setEditing] = useState(false);
  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
  });

  const logout = () => {
    localStorage.removeItem("veloraToken");
    localStorage.removeItem("veloraUser");
    router.replace("/login");
  };

  useEffect(() => {
    let cancelled = false;

    const loadAccount = async () => {
      setLoading(true);
      setOrdersLoading(true);
      setError("");
      setOrderError("");

      const token = localStorage.getItem("veloraToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (response.status === 401) {
          localStorage.removeItem("veloraToken");
          localStorage.removeItem("veloraUser");
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(await getApiError(response));
        }

        const data: ProfileResponse = await response.json();

        if (cancelled) return;

        const profile: User = {
          id: data.id,
          name: data.fullName || "",
          email: data.email || "",
          phone: data.phone || "",
          role: data.role,
        };

        setUser(profile);

        setForm({
          name: profile.name,
          email: profile.email,
          mobile: profile.phone || "",
        });

        localStorage.setItem("veloraUser", JSON.stringify(profile));
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load profile."
          );
          setLoading(false);
          setOrdersLoading(false);
        }

        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/orders/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (response.status === 401) {
          localStorage.removeItem("veloraToken");
          localStorage.removeItem("veloraUser");
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(await getApiError(response));
        }

        const data: Order[] = await response.json();

        if (!cancelled) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setOrderError(
            err instanceof Error
              ? err.message
              : "Unable to load orders."
          );
        }
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    };

    loadAccount();

    return () => {
      cancelled = true;
    };
  }, [router, retryCount]);

  const saveProfile = async () => {
    if (!form.name.trim()) {
      alert("Please enter your full name.");
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(form.mobile)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    const token = localStorage.getItem("veloraToken");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: form.name.trim(),
          phone: form.mobile.trim(),
        }),
      });

      if (response.status === 401) {
        logout();
        return;
      }

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      const data: ProfileResponse = await response.json();

      const updatedUser: User = {
        id: data.id,
        name: data.fullName,
        email: data.email,
        phone: data.phone || "",
        role: data.role,
      };

      setUser(updatedUser);

      setForm({
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.phone || "",
      });

      localStorage.setItem(
        "veloraUser",
        JSON.stringify(updatedUser)
      );

      setEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const changeTab = (tab: string) => {
    setActiveTab(tab);
    setSelectedOrder(null);
    setEditing(false);

    if (user) {
      setForm({
        name: user.name,
        email: user.email,
        mobile: user.phone || "",
      });
    }
  };

  const openOrder = (order: Order) => {
    setSelectedOrder(order);
    setActiveTab("orders");
  };

  const deliveredCount = orders.filter(
    (order) => normalizeStatus(getStatus(order)) === "delivered"
  ).length;

  const pendingCount = orders.filter((order) => {
    const status = normalizeStatus(getStatus(order));

    return !["delivered", "cancelled", "canceled"].includes(status);
  }).length;

  const renderOrderList = (recent = false) => {
    if (ordersLoading) {
      return <p className="account-muted">Loading orders...</p>;
    }

    if (orderError) {
      return (
        <div className="account-empty">
          <p>{orderError}</p>

          <button
            className="account-edit-btn"
            onClick={() => setRetryCount((n) => n + 1)}
          >
            Retry
          </button>
        </div>
      );
    }

    if (orders.length === 0) {
      return (
        <div className="account-empty">
          <span>◇</span>
          <h3>No orders yet</h3>
          <p>Your shopping journey starts here.</p>

          <Link href="/shop">Explore Collection →</Link>
        </div>
      );
    }

    return (
      <div className="account-order-list">
        {(recent ? orders.slice(0, 3) : orders).map((order) => (
          <article
            className="account-order-card"
            key={order.orderId}
          >
            <div className="account-order-card-header">
              <div>
                <strong>Order #{order.orderId}</strong>
                <p>
                  {formatDate(order.orderDate || order.date)}
                </p>
              </div>

              <span className="account-status">
                {getStatus(order)}
              </span>
            </div>

            {order.items?.slice(0, 2).map((item, index) => (
              <div
                className="order-item"
                key={`${item.id}-${index}`}
              >
                {(item.imageUrl || item.image) && (
                  <img
                    src={item.imageUrl || item.image}
                    alt={item.name}
                  />
                )}

                <div>
                  <strong>{item.name}</strong>
                  <span>
                    Size: {item.size || "N/A"} · Color:{" "}
                    {item.color || "N/A"}
                  </span>
                  <span>Quantity: {item.quantity}</span>
                </div>
              </div>
            ))}

            <div className="account-order-card-footer">
              <strong>{formatPrice(getTotal(order))}</strong>

              <button
                className="account-view-btn"
                onClick={() => openOrder(order)}
              >
                View & Track →
              </button>
            </div>
          </article>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="account-loading">
        Loading your account...
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="account-loading">
        <h2>Unable to load account</h2>
        <p>{error || "Profile not found."}</p>

        <button
          className="account-edit-btn"
          onClick={() => setRetryCount((n) => n + 1)}
        >
          Retry
        </button>

        <button className="account-cancel-btn" onClick={logout}>
          Back to Login
        </button>
      </div>
    );
  }

  const customer = selectedOrder?.customer || selectedOrder;

  return (
    <main className="account-page">
      <header className="account-topbar">
        <Link href="/" className="account-logo">
          VELORA<span>.</span>
        </Link>

        <nav className="account-top-links">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/cart">Bag</Link>
          <button onClick={logout}>Logout</button>
        </nav>
      </header>

      <section className="account-container">
        <div className="account-heading">
          <div>
            <span className="account-eyebrow">
              YOUR PERSONAL SPACE
            </span>
            <h1>My Account</h1>
            <p>Welcome back, {user.name}.</p>
          </div>

          <Link href="/shop" className="account-shop-btn">
            Continue Shopping →
          </Link>
        </div>

        <div className="account-layout">
          <aside className="account-sidebar">
            <div className="account-user-card">
              <div className="account-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <h3>{user.name}</h3>
              <p>{user.email}</p>
            </div>

            <nav className="account-navigation">
              <button
                className={activeTab === "overview" ? "active" : ""}
                onClick={() => changeTab("overview")}
              >
                <span>01</span> Overview
              </button>

              <button
                className={activeTab === "profile" ? "active" : ""}
                onClick={() => changeTab("profile")}
              >
                <span>02</span> My Profile
              </button>

              <button
                className={activeTab === "orders" ? "active" : ""}
                onClick={() => changeTab("orders")}
              >
                <span>03</span> My Orders
              </button>

              <Link href="/cart" className="account-bag-link">
                <span>04</span> Shopping Bag
              </Link>

              <button
                className="account-logout"
                onClick={logout}
              >
                <span>05</span> Logout
              </button>
            </nav>
          </aside>

          <div className="account-content">
            {activeTab === "overview" && (
              <>
                <div className="account-section-title">
                  <span className="account-eyebrow">DASHBOARD</span>
                  <h2>Account Overview</h2>
                </div>

                <div className="account-stats">
                  <div className="account-stat-card">
                    <span>Total Orders</span>
                    <strong>{ordersLoading ? "—" : orders.length}</strong>
                    <small>Your purchases</small>
                  </div>

                  <div className="account-stat-card">
                    <span>Delivered Orders</span>
                    <strong>{ordersLoading ? "—" : deliveredCount}</strong>
                    <small>Successfully delivered</small>
                  </div>

                  <div className="account-stat-card">
                    <span>Pending Orders</span>
                    <strong>{ordersLoading ? "—" : pendingCount}</strong>
                    <small>In progress</small>
                  </div>
                </div>

                <div className="account-panel">
                  <div className="account-panel-heading">
                    <div>
                      <span className="account-eyebrow">
                        RECENT ACTIVITY
                      </span>
                      <h2>Recent Orders</h2>
                    </div>

                    <button
                      className="account-text-btn"
                      onClick={() => changeTab("orders")}
                    >
                      View All →
                    </button>
                  </div>

                  {renderOrderList(true)}
                </div>
              </>
            )}

            {activeTab === "profile" && (
              <div className="account-panel">
                <div className="account-panel-heading">
                  <div>
                    <span className="account-eyebrow">
                      PERSONAL INFORMATION
                    </span>
                    <h2>My Profile</h2>
                  </div>

                  {!editing && (
                    <button
                      className="account-edit-btn"
                      onClick={() => setEditing(true)}
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                <div className="account-profile-form">
                  <label>
                    Full Name
                    <input
                      value={form.name}
                      disabled={!editing || saving}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </label>

                  <label>
                    Email Address
                    <input
                      type="email"
                      value={form.email}
                      disabled
                    />
                  </label>

                  <label>
                    Mobile Number
                    <input
                      type="tel"
                      value={form.mobile}
                      maxLength={10}
                      disabled={!editing || saving}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          mobile: e.target.value.replace(/\D/g, ""),
                        })
                      }
                    />
                  </label>

                  {editing && (
                    <div className="account-form-actions">
                      <button
                        className="account-cancel-btn"
                        disabled={saving}
                        onClick={() => changeTab("profile")}
                      >
                        Cancel
                      </button>

                      <button
                        className="account-save-btn"
                        disabled={saving}
                        onClick={saveProfile}
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="account-panel">
                <div className="account-panel-heading">
                  <div>
                    <span className="account-eyebrow">
                      PURCHASE HISTORY
                    </span>
                    <h2>
                      {selectedOrder ? "Order Details" : "My Orders"}
                    </h2>
                  </div>

                  {selectedOrder && (
                    <button
                      className="account-text-btn"
                      onClick={() => setSelectedOrder(null)}
                    >
                      ← Back to Orders
                    </button>
                  )}
                </div>

                {!selectedOrder ? (
                  renderOrderList()
                ) : (
                  <div className="account-order-details">
                    <div className="order-detail-top">
                      <div>
                        <span>Order ID</span>
                        <h3>#{selectedOrder.orderId}</h3>
                      </div>

                      <span className="account-status">
                        {getStatus(selectedOrder)}
                      </span>
                    </div>

                    <p className="order-detail-date">
                      Placed on{" "}
                      {formatDate(
                        selectedOrder.orderDate || selectedOrder.date
                      )}
                    </p>

                    <OrderTracking status={getStatus(selectedOrder)} />

                    <h3 className="order-items-heading">
                      Ordered Products
                    </h3>

                    {selectedOrder.items?.map((item, index) => (
                      <div
                        className="order-item"
                        key={`${item.id}-${index}`}
                      >
                        {(item.imageUrl || item.image) && (
                          <img
                            src={item.imageUrl || item.image}
                            alt={item.name}
                          />
                        )}

                        <div>
                          <strong>{item.name}</strong>
                          <span>
                            Size: {item.size || "N/A"} · Color:{" "}
                            {item.color || "N/A"}
                          </span>
                          <span>Quantity: {item.quantity}</span>
                        </div>

                        <strong>
                          {formatPrice(item.price * item.quantity)}
                        </strong>
                      </div>
                    ))}

                    <div className="order-detail-summary">
                      <div>
                        <span>Subtotal</span>
                        <strong>
                          {formatPrice(
                            selectedOrder.subtotal ??
                              selectedOrder.items?.reduce(
                                (sum, item) =>
                                  sum + item.price * item.quantity,
                                0
                              ) ??
                              0
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>Shipping</span>
                        <strong>
                          {formatPrice(selectedOrder.shipping || 0)}
                        </strong>
                      </div>

                      <div className="order-total">
                        <span>Total</span>
                        <strong>
                          {formatPrice(getTotal(selectedOrder))}
                        </strong>
                      </div>
                    </div>

                    <div className="order-payment-info">
                      <p>
                        Payment Method:{" "}
                        <strong>
                          {selectedOrder.paymentMethod || "COD"}
                        </strong>
                      </p>

                      {selectedOrder.paymentStatus && (
                        <p>
                          Payment Status:{" "}
                          <strong>{selectedOrder.paymentStatus}</strong>
                        </p>
                      )}
                    </div>

                    {customer && (
                      <div className="order-address">
                        <h3>Delivery Address</h3>
                        <p>{customer.fullName}</p>
                        <p>{customer.address}</p>

                        {"landmark" in customer && customer.landmark && (
                          <p>{customer.landmark}</p>
                        )}

                        <p>
                          {customer.city}, {customer.state} -{" "}
                          {customer.pincode}
                        </p>
                        <p>{customer.phone}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="account-footer">
        <Link href="/">VELORA<span>.</span></Link>
        <p>© 2026 VELORA. Developed under SK Solution.</p>
      </footer>
    </main>
  );
}