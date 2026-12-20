
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  Eye,
  X,
  Download,
  Truck,
  Clock3,
  CheckCircle2,
  IndianRupee,
  MoreHorizontal,
  RefreshCw,
} from "lucide-react";

import "./globals.css";

const API_URL = "http://localhost:8080/api/orders";

type BackendStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

type OrderItem = {
  id: number;
  productId: number;
  name: string;
  imageUrl: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  total: number;
};

type BackendOrder = {
  orderId: number;
  userEmail: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  totalAmount: number;
  paymentMethod: string;
  status: BackendStatus;
  orderDate: string;
  items: OrderItem[];
};

type Order = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  date: string;
  items: number;
  productNames: string[];
  orderItems: OrderItem[];
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  address: string;
};

const backendToFrontend: Record<BackendStatus, OrderStatus> = {
  PENDING: "Pending",
  CONFIRMED: "Processing",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

const frontendToBackend: Record<OrderStatus, BackendStatus> = {
  Pending: "PENDING",
  Processing: "CONFIRMED",
  Shipped: "SHIPPED",
  "Out for Delivery": "OUT_FOR_DELIVERY",
  Delivered: "DELIVERED",
  Cancelled: "CANCELLED",
};

const statusOptions: OrderStatus[] = [
  "Pending",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const navigation = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Inventory", href: "/admin/inventory", icon: Warehouse },
  { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
  { label: "Returns", href: "/admin/returns", icon: RotateCcw },
  { label: "Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
];

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function mapOrder(data: BackendOrder): Order {
  return {
    id: String(data.orderId),
    customer: data.fullName,
    email: data.userEmail,
    phone: data.phone,
    date: data.orderDate,
    items: data.items?.length ?? 0,
    productNames: data.items?.map((item) => item.name) ?? [],
    orderItems: data.items ?? [],
    total: Number(data.totalAmount),
    paymentMethod: data.paymentMethod || "-",
    status: backendToFrontend[data.status],
    address: [
      data.address,
      data.city,
      data.state,
      data.pincode,
    ]
      .filter(Boolean)
      .join(", "),
  };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updating, setUpdating] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // FETCH ALL ADMIN ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("veloraToken");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(`${API_URL}/admin/all`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("veloraToken");
        localStorage.removeItem("veloraUser");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to fetch orders.");
      }

      const data: BackendOrder[] = await response.json();

      setOrders(data.map(mapOrder));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // FILTER ORDERS
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(searchValue) ||
        order.customer.toLowerCase().includes(searchValue) ||
        order.email.toLowerCase().includes(searchValue) ||
        order.phone.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "All" ||
        order.paymentMethod === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  // STATISTICS
  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const processingCount = orders.filter(
    (order) =>
      order.status === "Processing" ||
      order.status === "Shipped" ||
      order.status === "Out for Delivery"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  // UPDATE ORDER STATUS
  const updateOrderStatus = async (
    orderId: string,
    value: OrderStatus
  ) => {
    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("veloraToken");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: frontendToBackend[value],
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("veloraToken");
        localStorage.removeItem("veloraUser");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || "Order status update failed."
        );
      }

      const updatedData: BackendOrder = await response.json();
      const updatedOrder = mapOrder(updatedData);

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? updatedOrder : order
        )
      );

      setSelectedOrder(updatedOrder);
      setSuccess("Order status updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update order status."
      );
    } finally {
      setUpdating(false);
    }
  };

  // CSV EXPORT
  const exportOrders = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Phone",
      "Date",
      "Items",
      "Total",
      "Payment Method",
      "Order Status",
      "Address",
    ];

    const rows = filteredOrders.map((order) => [
      order.id,
      order.customer,
      order.email,
      order.phone,
      formatDate(order.date),
      order.items,
      order.total,
      order.paymentMethod,
      order.status,
      order.address,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "velora-orders.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPaymentFilter("All");
  };

  return (
    <main className="orders-admin">

      {/* SIDEBAR */}
      <aside
        className={`orders-sidebar ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <Link href="/" className="orders-brand">
          VELORA<span>.</span>
          <small>ADMIN PANEL</small>
        </Link>

        <div className="orders-admin-profile">
          <div className="orders-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>Store Manager</span>
          </div>
          <MoreHorizontal size={18} />
        </div>

        <p className="orders-nav-heading">MAIN MENU</p>

        <nav className="orders-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`orders-nav-link ${
                  item.label === "Orders" ? "active" : ""
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="orders-sidebar-bottom">
          <Link href="/" className="orders-store-link">
            <Eye size={17} />
            View Store
          </Link>
          <p>VELORA © 2026</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="orders-main">

        {/* TOPBAR */}
        <header className="orders-topbar">
          <div className="orders-topbar-left">
            <button
              type="button"
              className="orders-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span>ADMINISTRATION / SALES</span>
              <h1>Orders</h1>
            </div>
          </div>

          <div className="orders-topbar-right">
            <button
              type="button"
              className="orders-bell"
              aria-label="Refresh orders"
              onClick={fetchOrders}
              title="Refresh orders"
            >
              <RefreshCw size={19} />
            </button>

            <div className="orders-topbar-user">
              <div className="orders-avatar">A</div>
              <div>
                <strong>Admin</strong>
                <span>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        <div className="orders-content">

          {/* ERROR / SUCCESS */}
          {error && (
            <div className="orders-message orders-error">
              {error}
            </div>
          )}

          {success && (
            <div className="orders-message orders-success">
              {success}
            </div>
          )}

          {/* PAGE HEADING */}
          <section className="orders-page-heading">
            <div>
              <span className="orders-eyebrow">ORDER OPERATIONS</span>
              <h2>Order Management</h2>
              <p>
                Track customer orders, payments and delivery progress.
              </p>
            </div>

            <button
              type="button"
              className="orders-export-button"
              onClick={exportOrders}
            >
              <Download size={16} />
              Export CSV
            </button>
          </section>

          {/* STATISTICS */}
          <section className="orders-stats">
            <article>
              <div className="orders-stat-icon">
                <ShoppingBag size={19} />
              </div>
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
              <small>All recorded orders</small>
            </article>

            <article>
              <div className="orders-stat-icon">
                <IndianRupee size={19} />
              </div>
              <span>Order Value</span>
              <strong>{formatPrice(totalRevenue)}</strong>
              <small>Excluding cancelled orders</small>
            </article>

            <article>
              <div className="orders-stat-icon">
                <Clock3 size={19} />
              </div>
              <span>Pending Orders</span>
              <strong>{pendingCount}</strong>
              <small>Awaiting processing</small>
            </article>

            <article>
              <div className="orders-stat-icon">
                <Truck size={19} />
              </div>
              <span>Processing</span>
              <strong>{processingCount}</strong>
              <small>Being prepared or shipped</small>
            </article>

            <article>
              <div className="orders-stat-icon">
                <CheckCircle2 size={19} />
              </div>
              <span>Delivered</span>
              <strong>{deliveredCount}</strong>
              <small>Successfully delivered</small>
            </article>
          </section>

          {/* ORDERS TABLE */}
          <section className="orders-directory">

            <div className="orders-directory-heading">
              <div>
                <span className="orders-eyebrow">SALES OVERVIEW</span>
                <h3>All Orders</h3>
              </div>
              <span>{filteredOrders.length} orders found</span>
            </div>

            {/* FILTERS */}
            <div className="orders-filters">
              <div className="orders-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search order ID or customer..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by order status"
              >
                <option value="All">All Order Status</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <select
                value={paymentFilter}
                onChange={(event) => setPaymentFilter(event.target.value)}
                aria-label="Filter by payment method"
              >
                <option value="All">All Payment Methods</option>
                {Array.from(
                  new Set(orders.map((order) => order.paymentMethod))
                ).map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="orders-reset"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>

            {/* TABLE */}
            <div className="orders-table-wrap">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>CUSTOMER</th>
                    <th>DATE</th>
                    <th>ITEMS</th>
                    <th>TOTAL</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong className="orders-id">
                          #{order.id}
                        </strong>
                      </td>

                      <td>
                        <div className="orders-customer">
                          <strong>{order.customer}</strong>
                          <span>{order.email}</span>
                        </div>
                      </td>

                      <td>{formatDate(order.date)}</td>

                      <td>{order.items} items</td>

                      <td className="orders-total">
                        {formatPrice(order.total)}
                      </td>

                      <td>
                        <div className="orders-payment">
                          <strong>{order.paymentMethod}</strong>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`orders-status ${order.status
                            .toLowerCase()
                            .replaceAll(" ", "-")}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="orders-view-button"
                          onClick={() => {
                            setSelectedOrder(order);
                            setError("");
                            setSuccess("");
                          }}
                          aria-label={`View order ${order.id}`}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {loading && (
                <div className="orders-empty">
                  <p>Loading orders...</p>
                </div>
              )}

              {!loading && filteredOrders.length === 0 && (
                <div className="orders-empty">
                  <ShoppingBag size={34} />
                  <h3>No orders found</h3>
                  <p>Try changing your search or filters.</p>
                  <button type="button" onClick={resetFilters}>
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </section>

          <footer className="orders-footer">
            <span>© 2026 VELORA. Developed under SK Solution.</span>
            <span>ORDER MANAGEMENT</span>
          </footer>
        </div>
      </section>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="orders-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !updating) {
              setSelectedOrder(null);
            }
          }}
        >
          <section
            className="orders-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
          >
            <div className="orders-modal-heading">
              <div>
                <span className="orders-eyebrow">ORDER DETAILS</span>
                <h2 id="order-modal-title">
                  #{selectedOrder.id}
                </h2>
                <p>Placed on {formatDate(selectedOrder.date)}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                disabled={updating}
                aria-label="Close order details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="orders-detail-section">
              <h3>Customer Information</h3>
              <div className="orders-detail-grid">
                <div>
                  <span>Customer Name</span>
                  <strong>{selectedOrder.customer}</strong>
                </div>
                <div>
                  <span>Email Address</span>
                  <strong>{selectedOrder.email}</strong>
                </div>
                <div>
                  <span>Phone Number</span>
                  <strong>{selectedOrder.phone}</strong>
                </div>
                <div>
                  <span>Delivery Address</span>
                  <strong>{selectedOrder.address || "-"}</strong>
                </div>
              </div>
            </div>

            <div className="orders-detail-section">
              <h3>Order Items ({selectedOrder.items})</h3>

              <div className="orders-product-list">
                {selectedOrder.orderItems.map((item) => (
                  <div
                    key={item.id}
                    className="orders-product-item"
                  >
                    <div className="orders-product-info">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="orders-product-image"
                        />
                      ) : (
                        <div className="orders-product-image orders-product-placeholder">
                          <Package size={20} />
                        </div>
                      )}

                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          Size: {item.size || "-"} | Color: {item.color || "-"}
                        </span>
                        <span>Quantity: {item.quantity}</span>
                      </div>
                    </div>

                    <strong>
                      {formatPrice(Number(item.total))}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="orders-detail-total">
                <span>Order Total</span>
                <strong>{formatPrice(selectedOrder.total)}</strong>
              </div>
            </div>

            <div className="orders-detail-section">
              <h3>Payment Information</h3>

              <div className="orders-detail-grid">
                <div>
                  <span>Payment Method</span>
                  <strong>{selectedOrder.paymentMethod}</strong>
                </div>
                <div>
                  <span>Payment Amount</span>
                  <strong>{formatPrice(selectedOrder.total)}</strong>
                </div>
              </div>
            </div>

            <div className="orders-detail-section">
              <h3>Order Fulfilment</h3>

              <label className="orders-modal-label">
                Update Order Status

                <select
                  value={selectedOrder.status}
                  disabled={updating}
                  onChange={(event) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      event.target.value as OrderStatus
                    )
                  }
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              {updating && (
                <p className="orders-update-message">
                  Updating order status...
                </p>
              )}
            </div>

            <div className="orders-modal-actions">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                disabled={updating}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
