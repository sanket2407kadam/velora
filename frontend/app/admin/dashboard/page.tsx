
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Tags,
  Warehouse,
  TicketPercent,
  RotateCcw,
  ChartNoAxesCombined,
  Search,
  Bell,
  Menu,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
  MoreHorizontal,
  Eye,
  Plus,
  AlertTriangle,
  Clock3,
  CheckCircle2,
  Truck,
  LogOut,
} from "lucide-react";

import "./globals.css";

const API_URL = "http://localhost:8080";

type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type DailySale = {
  day: string;
  revenue: number;
  orders: number;
  height: number;
};

type RecentOrder = {
  id: number;
  customer: string;
  initials: string;
  product: string;
  date: string | null;
  amount: number;
  status: string;
};

type TopProduct = {
  productId: number | null;
  name: string;
  category: string;
  price: number | null;
  sold: number;
  image: string | null;
};

type InventoryAlert = {
  id: number;
  name: string;
  stock: number;
  image: string | null;
};

type DashboardData = {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  productsSold: number;
  weeklyRevenue: number;
  weeklyChange: number;
  weeklySales: DailySale[];
  orderStatuses: {
    delivered: number;
    processing: number;
    shipped: number;
    pending: number;
  };
  recentOrders: RecentOrder[];
  topProducts: TopProduct[];
  inventoryAlerts: InventoryAlert[];
};

const navigation = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Categories", href: "/admin/categories", icon: Tags },
      { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
      { label: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Inventory", href: "/admin/inventory", icon: Warehouse },
      { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
      { label: "Returns", href: "/admin/returns", icon: RotateCcw },
      { label: "Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
    ],
  },
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (value: string | null) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getOrderStatus = (status: string) => {
  switch (status) {
    case "DELIVERED":
      return { label: "Delivered", className: "delivered" };
    case "CONFIRMED":
      return { label: "Processing", className: "processing" };
    case "SHIPPED":
      return { label: "Shipped", className: "shipped" };
    case "OUT_FOR_DELIVERY":
      return { label: "Out for Delivery", className: "shipped" };
    case "CANCELLED":
      return { label: "Cancelled", className: "cancelled" };
    default:
      return { label: "Pending", className: "pending" };
  }
};

export default function AdminDashboardPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      const token = localStorage.getItem("veloraToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const authResponse = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        if (!authResponse.ok) {
          localStorage.removeItem("veloraToken");
          localStorage.removeItem("veloraUser");
          router.replace("/login");
          return;
        }

        const user: AdminUser = await authResponse.json();

        if (user.role?.toUpperCase() !== "ADMIN") {
          router.replace("/");
          return;
        }

        if (cancelled) return;

        setAdmin(user);
        setCheckingAuth(false);

        const dashboardResponse = await fetch(
          `${API_URL}/api/admin/dashboard`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        if (!dashboardResponse.ok) {
          const message = await dashboardResponse.text();
          throw new Error(
            message || "Unable to load dashboard information."
          );
        }

        const data: DashboardData = await dashboardResponse.json();

        if (!cancelled) {
          setDashboard(data);
          setDashboardError("");
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);

        if (!cancelled) {
          setDashboardError(
            error instanceof Error
              ? error.message
              : "Something went wrong while loading dashboard."
          );
        }
      } finally {
        if (!cancelled) {
          setCheckingAuth(false);
          setLoadingDashboard(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("veloraToken");
    localStorage.removeItem("veloraUser");
    router.replace("/login");
  }

  if (checkingAuth || !admin) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FCFAF4",
          color: "#244A3C",
          fontSize: "15px",
        }}
      >
        Verifying admin access...
      </main>
    );
  }

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(dashboard?.totalRevenue || 0),
      change: "All time",
      note: "Non-cancelled orders",
      positive: true,
      icon: IndianRupee,
    },
    {
      title: "Total Orders",
      value: (dashboard?.totalOrders || 0).toLocaleString("en-IN"),
      change: "All time",
      note: "Orders received",
      positive: true,
      icon: ShoppingBag,
    },
    {
      title: "Total Customers",
      value: (dashboard?.totalCustomers || 0).toLocaleString("en-IN"),
      change: "All time",
      note: "Unique ordering customers",
      positive: true,
      icon: Users,
    },
    {
      title: "Products Sold",
      value: (dashboard?.productsSold || 0).toLocaleString("en-IN"),
      change: "All time",
      note: "Units in non-cancelled orders",
      positive: true,
      icon: Package,
    },
  ];

  const sales = dashboard?.weeklySales || [];
  const orders = dashboard?.recentOrders || [];
  const products = dashboard?.topProducts || [];
  const inventoryAlerts = dashboard?.inventoryAlerts || [];

  const orderStatuses = dashboard?.orderStatuses || {
    delivered: 0,
    processing: 0,
    shipped: 0,
    pending: 0,
  };

  const maxRevenue = Math.max(
    ...sales.map((item) => Number(item.revenue || 0)),
    0
  );

  const chartAxis = [4, 3, 2, 1, 0].map((step) =>
    Math.round((maxRevenue / 4) * step)
  );

  const weeklyChange = dashboard?.weeklyChange || 0;

  return (
    <main className="admin-dashboard">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand">
          VELORA<span>.</span>
          <small>ADMIN PANEL</small>
        </Link>

        <div className="admin-profile">
          <div className="admin-profile-avatar">
            {admin.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{admin.name}</strong>
            <span>Store Manager</span>
          </div>
          <MoreHorizontal size={19} />
        </div>

        <nav className="admin-navigation">
          {navigation.map((group) => (
            <div className="admin-nav-group" key={group.title}>
              <p className="admin-nav-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.label === "Dashboard";

                return (
                  <Link
                    href={item.href}
                    key={item.label}
                    className={`admin-nav-link ${active ? "active" : ""}`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-help">
            <span>NEED HELP?</span>
            <p>Manage your store with confidence.</p>
            <Link href="/contact">Contact Support →</Link>
          </div>

          <Link href="/" className="admin-store-link">
            <Eye size={17} />
            View Store
          </Link>

          <p className="admin-sidebar-copy">VELORA © 2026</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="admin-main">
        {/* TOPBAR */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu"
              aria-label="Menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="admin-breadcrumb">
                ADMINISTRATION / OVERVIEW
              </span>
              <h1>Dashboard</h1>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search anything..."
                aria-label="Search dashboard"
              />
              <span>⌘ K</span>
            </div>

            <button
              type="button"
              className="admin-notification"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="admin-topbar-user">
              <div className="admin-profile-avatar">
                {admin.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{admin.name}</strong>
                <span>{admin.email}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                padding: "10px 13px",
                border: "1px solid #e5e0d5",
                borderRadius: "6px",
                background: "#fff",
                color: "#244A3C",
                cursor: "pointer",
              }}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="admin-content">
          {/* WELCOME */}
          <section className="admin-welcome">
            <div>
              <span className="admin-section-eyebrow">
                STORE OVERVIEW
              </span>
              <h2>Welcome back, {admin.name}.</h2>
              <p>
                Here&apos;s what&apos;s happening with your store today.
              </p>
            </div>

            <Link href="/admin/products" className="admin-primary-button">
              <Plus size={17} />
              Add New Product
            </Link>
          </section>

          {dashboardError && (
            <div
              role="alert"
              style={{
                padding: "14px 16px",
                marginBottom: "20px",
                borderRadius: "8px",
                background: "#fff1ed",
                color: "#9c3827",
                fontSize: "14px",
              }}
            >
              {dashboardError}
            </div>
          )}

          {/* STAT CARDS */}
          <section className="admin-stat-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className="admin-stat-card" key={stat.title}>
                  <div className="admin-stat-top">
                    <span>{stat.title}</span>
                    <div className="admin-stat-icon">
                      <Icon size={19} />
                    </div>
                  </div>

                  <h3>
                    {loadingDashboard ? "Loading..." : stat.value}
                  </h3>

                  <div className="admin-stat-bottom">
                    <span className="admin-change positive">
                      <ArrowUpRight size={14} />
                      {stat.change}
                    </span>

                    <span>{stat.note}</span>
                  </div>
                </article>
              );
            })}
          </section>

          {/* CHART + SIDE PANEL */}
          <section className="admin-middle-grid">
            <article className="admin-panel admin-sales-panel">
              <div className="admin-panel-heading">
                <div>
                  <span className="admin-section-eyebrow">
                    PERFORMANCE
                  </span>
                  <h3>Sales Overview</h3>
                  <p>Your weekly sales performance</p>
                </div>

                <select aria-label="Sales period" defaultValue="week">
                  <option value="week">This Week</option>
                </select>
              </div>

              <div className="admin-chart-summary">
                <h2>
                  {loadingDashboard
                    ? "Loading..."
                    : formatCurrency(dashboard?.weeklyRevenue || 0)}
                </h2>
                <span>
                  {weeklyChange >= 0 ? (
                    <ArrowUpRight size={15} />
                  ) : (
                    <ArrowDownRight size={15} />
                  )}
                  {weeklyChange >= 0 ? "+" : ""}
                  {weeklyChange}% vs previous 7 days
                </span>
              </div>

              <div className="admin-chart">
                <div className="admin-chart-y-axis">
                  {chartAxis.map((value, index) => (
                    <span key={index}>
                      ₹{Math.round(value / 1000)}k
                    </span>
                  ))}
                </div>

                <div className="admin-chart-content">
                  <div className="admin-chart-grid-lines">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>

                  <div className="admin-chart-bars">
                    {sales.map((item, index) => (
                      <div className="admin-chart-column" key={`${item.day}-${index}`}>
                        <div className="admin-bar-track">
                          <div
                            className={`admin-bar ${
                              index === sales.length - 1 ? "highlight" : ""
                            }`}
                            style={{ height: `${item.height}%` }}
                            title={formatCurrency(item.revenue)}
                          />
                        </div>
                        <span>{item.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {!loadingDashboard && sales.length === 0 && (
                <p>No sales data available for this week.</p>
              )}
            </article>

            <article className="admin-panel admin-order-summary">
              <div className="admin-panel-heading">
                <div>
                  <span className="admin-section-eyebrow">
                    ORDER ACTIVITY
                  </span>
                  <h3>Order Status</h3>
                  <p>Current order distribution</p>
                </div>
              </div>

              <div className="admin-order-total">
                <strong>
                  {loadingDashboard
                    ? "..."
                    : (
                        orderStatuses.delivered +
                        orderStatuses.processing +
                        orderStatuses.shipped +
                        orderStatuses.pending
                      ).toLocaleString("en-IN")}
                </strong>
                <span>Active Order Status Summary</span>
              </div>

              <div className="admin-status-list">
                <div>
                  <span>
                    <i className="status-dot delivered-dot" />
                    Delivered
                  </span>
                  <strong>{orderStatuses.delivered}</strong>
                </div>
                <div>
                  <span>
                    <i className="status-dot processing-dot" />
                    Processing
                  </span>
                  <strong>{orderStatuses.processing}</strong>
                </div>
                <div>
                  <span>
                    <i className="status-dot shipped-dot" />
                    Shipped
                  </span>
                  <strong>{orderStatuses.shipped}</strong>
                </div>
                <div>
                  <span>
                    <i className="status-dot pending-dot" />
                    Pending
                  </span>
                  <strong>{orderStatuses.pending}</strong>
                </div>
              </div>

              <Link href="/admin/orders" className="admin-panel-link">
                View all orders →
              </Link>
            </article>
          </section>

          {/* RECENT ORDERS */}
          <section className="admin-panel admin-table-panel">
            <div className="admin-panel-heading">
              <div>
                <span className="admin-section-eyebrow">
                  LATEST ACTIVITY
                </span>
                <h3>Recent Orders</h3>
                <p>Track your latest customer purchases.</p>
              </div>

              <Link href="/admin/orders" className="admin-view-all">
                View All Orders →
              </Link>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>PRODUCT</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {loadingDashboard ? (
                    <tr>
                      <td colSpan={6}>Loading recent orders...</td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={6}>No orders found.</td>
                    </tr>
                  ) : (
                    orders.map((order) => {
                      const status = getOrderStatus(order.status);

                      return (
                        <tr key={order.id}>
                          <td className="admin-order-id">
                            #VLR-{order.id}
                          </td>

                          <td>
                            <div className="admin-customer">
                              <span>{order.initials || "C"}</span>
                              {order.customer}
                            </div>
                          </td>

                          <td>{order.product}</td>
                          <td>{formatDate(order.date)}</td>
                          <td className="admin-amount">
                            {formatCurrency(order.amount)}
                          </td>

                          <td>
                            <span
                              className={`admin-status status-${status.className}`}
                            >
                              {status.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* PRODUCTS + INVENTORY */}
          <section className="admin-bottom-grid">
            <article className="admin-panel admin-products-panel">
              <div className="admin-panel-heading">
                <div>
                  <span className="admin-section-eyebrow">
                    BEST PERFORMERS
                  </span>
                  <h3>Top Products</h3>
                </div>

                <Link href="/admin/products" className="admin-view-all">
                  View All →
                </Link>
              </div>

              <div className="admin-product-list">
                {loadingDashboard ? (
                  <p>Loading products...</p>
                ) : products.length === 0 ? (
                  <p>No product sales available.</p>
                ) : (
                  products.map((product, index) => (
                    <div
                      className="admin-product-item"
                      key={product.productId ?? index}
                    >
                      {product.image ? (
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <div className="admin-product-image-placeholder" />
                      )}

                      <div className="admin-product-info">
                        <strong>{product.name}</strong>
                        <span>
                          {product.category} · {product.sold} sold
                        </span>
                      </div>

                      <strong className="admin-product-price">
                        {formatCurrency(product.price || 0)}
                      </strong>
                    </div>
                  ))
                )}
              </div>
            </article>

            <article className="admin-panel admin-inventory-panel">
              <div className="admin-panel-heading">
                <div>
                  <span className="admin-section-eyebrow">
                    STOCK MONITOR
                  </span>
                  <h3>Inventory Alerts</h3>
                </div>

                <AlertTriangle size={20} color="#B69A75" />
              </div>

              {loadingDashboard ? (
                <p>Loading inventory...</p>
              ) : inventoryAlerts.length === 0 ? (
                <div className="admin-inventory-alert">
                  <div>
                    <strong>All stock levels look good</strong>
                    <span>No products at or below 10 units.</span>
                  </div>
                  <CheckCircle2 size={19} color="#477B58" />
                </div>
              ) : (
                inventoryAlerts.map((product) => (
                  <div
                    className="admin-inventory-alert"
                    key={product.id}
                  >
                    <div>
                      <strong>{product.name}</strong>
                      <span>
                        Only {product.stock} units remaining
                      </span>
                    </div>

                    <span
                      className={
                        product.stock <= 5
                          ? "stock-danger"
                          : "stock-warning"
                      }
                    >
                      {product.stock <= 5 ? "CRITICAL" : "LOW"}
                    </span>
                  </div>
                ))
              )}

              <Link href="/admin/inventory" className="admin-panel-link">
                Manage Inventory →
              </Link>
            </article>
          </section>

          {/* QUICK ACTIVITY */}
          <section className="admin-quick-activity">
            <div>
              <Clock3 size={19} />
              <span>
                {dashboard?.orderStatuses.pending || 0} orders awaiting confirmation.
              </span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>
                {dashboard?.orderStatuses.delivered || 0} orders delivered.
              </span>
            </div>

            <div>
              <Truck size={19} />
              <span>
                {dashboard?.orderStatuses.shipped || 0} orders in transit.
              </span>
            </div>
          </section>

          <footer className="admin-footer">
            <span>© 2026 VELORA. Developed under SK Solution.</span>
            <span>ADMINISTRATION PANEL</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
