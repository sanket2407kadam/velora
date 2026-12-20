
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Warehouse,
  TicketPercent,
  RefreshCcw,
  BarChart3,
  Search,
  Bell,
  CalendarDays,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ShoppingCart,
  UserRound,
  ArrowUpRight,
  Download,
  Menu,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import "./globals.css";

const API_URL = "http://localhost:8080";

type DailySale = {
  label: string;
  revenue: number;
  orders: number;
};

type CategorySale = {
  category: string;
  revenue: number;
  quantity: number;
};

type TopProduct = {
  productId: number;
  name: string;
  category: string;
  image: string | null;
  quantity: number;
  revenue: number;
};

type AnalyticsResponse = {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  averageOrderValue: number;
  sales: DailySale[];
  categories: CategorySale[];
  topProducts: TopProduct[];
};

const categoryColors = [
  "#B69A75",
  "#8C7355",
  "#D6B991",
  "#6E6253",
  "#C9C0B4",
  "#A88960",
  "#D8C6AC",
  "#76614B",
  "#B7A48D",
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

export default function AnalyticsPage() {
  const [range, setRange] = useState("year");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("veloraToken");

        if (!token) {
          throw new Error("Please login as administrator to view analytics.");
        }

        const response = await fetch(
          `${API_URL}/api/admin/analytics?range=${range}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            throw new Error("Unauthorized. Please login as administrator.");
          }

          const message = await response.text();
          throw new Error(message || "Failed to load analytics data.");
        }

        const data: AnalyticsResponse = await response.json();

        if (!ignore) {
          setAnalytics(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading analytics."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      ignore = true;
    };
  }, [range]);

  const chartData = useMemo(
    () =>
      (analytics?.sales || []).map((item) => ({
        month: item.label,
        revenue: Number(item.revenue || 0),
        orders: Number(item.orders || 0),
      })),
    [analytics]
  );

  const categoryData = useMemo(() => {
    const categories = analytics?.categories || [];

    const totalRevenue = categories.reduce(
      (sum, item) => sum + Number(item.revenue || 0),
      0
    );

    return categories.map((item) => ({
      name: item.category,
      value:
        totalRevenue > 0
          ? Number(
              ((Number(item.revenue || 0) / totalRevenue) * 100).toFixed(1)
            )
          : 0,
      revenue: Number(item.revenue || 0),
      quantity: Number(item.quantity || 0),
    }));
  }, [analytics]);

  const products = analytics?.topProducts || [];

  const handleExport = () => {
    if (!analytics) return;

    const headers = ["Product", "Category", "Units Sold", "Revenue"];

    const rows = products.map((product) => [
      product.name,
      product.category,
      product.quantity,
      product.revenue,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "velora-analytics.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(analytics?.totalRevenue || 0),
      change: "Live data",
      positive: true,
      icon: IndianRupee,
      note: "Selected period revenue",
    },
    {
      title: "Total Orders",
      value: (analytics?.totalOrders || 0).toLocaleString("en-IN"),
      change: "Live data",
      positive: true,
      icon: ShoppingCart,
      note: "Orders received",
    },
    {
      title: "Average Order Value",
      value: formatCurrency(analytics?.averageOrderValue || 0),
      change: "Live data",
      positive: true,
      icon: TrendingUp,
      note: "Average per order",
    },
    {
      title: "Customers",
      value: (analytics?.totalCustomers || 0).toLocaleString("en-IN"),
      change: "Live data",
      positive: true,
      icon: UserRound,
      note: "Unique customers",
    },
  ];

  // EXISTING ADMIN NAVIGATION - UNCHANGED
  const navigation = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Categories", href: "/admin/categories", icon: Tags },
    { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Inventory", href: "/admin/inventory", icon: Warehouse },
    { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
    { label: "Returns", href: "/admin/returns", icon: RefreshCcw },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  ];

  return (
    <main className="analytics-page">
      {sidebarOpen && (
        <button
          className="analytics-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`analytics-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="analytics-brand">
          <Link href="/" className="analytics-logo">
            VELORA<span>.</span>
          </Link>
          <p>ADMINISTRATION</p>
          <button
            className="analytics-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="analytics-nav-label">MENU</div>

        <nav className="analytics-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`analytics-nav-link ${
                  item.label === "Analytics" ? "active" : ""
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="analytics-sidebar-bottom">
          <div className="analytics-admin-profile">
            <div className="analytics-avatar">A</div>
            <div>
              <h4>Administrator</h4>
              <p>Store Manager</p>
            </div>
          </div>
        </div>
      </aside>

      <section className="analytics-main">
        <header className="analytics-topbar">
          <div className="analytics-topbar-left">
            <button
              className="analytics-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="analytics-breadcrumb">ADMIN / ANALYTICS</p>
              <h1>Analytics Overview</h1>
            </div>
          </div>

          <div className="analytics-top-actions">
            <button className="analytics-icon-button" aria-label="Search">
              <Search size={19} />
            </button>
            <button
              className="analytics-icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="analytics-notification-dot" />
            </button>
            <div className="analytics-top-avatar">A</div>
          </div>
        </header>

        <div className="analytics-content">
          <div className="analytics-heading-row">
            <div>
              <span className="analytics-eyebrow">STORE PERFORMANCE</span>
              <h2>Business Analytics</h2>
              <p>
                Track your store performance, sales and customer activity.
              </p>
            </div>

            <div className="analytics-heading-actions">
              <div className="analytics-date-select">
                <CalendarDays size={17} />
                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  aria-label="Select date range"
                >
                  <option value="week">Last 7 Days</option>
                  <option value="month">Last 6 Months</option>
                  <option value="year">This Year</option>
                </select>
              </div>

              <button
                className="analytics-export-button"
                onClick={handleExport}
                disabled={loading || !analytics}
              >
                <Download size={17} />
                Export
              </button>
            </div>
          </div>

          {error && <div className="analytics-error">{error}</div>}

          <section className="analytics-stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className="analytics-stat-card" key={stat.title}>
                  <div className="analytics-stat-top">
                    <span>{stat.title}</span>
                    <div className="analytics-stat-icon">
                      <Icon size={19} />
                    </div>
                  </div>

                  <h3>{loading ? "Loading..." : stat.value}</h3>

                  <div className="analytics-stat-bottom">
                    <span
                      className={`analytics-change ${
                        stat.positive ? "positive" : "negative"
                      }`}
                    >
                      <TrendingUp size={14} />
                      {stat.change}
                    </span>
                    <span>{stat.note}</span>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="analytics-charts-grid">
            <article className="analytics-panel analytics-revenue-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Revenue Overview</h3>
                  <p>Revenue performance during selected period</p>
                </div>
                <span className="analytics-panel-badge">
                  <TrendingUp size={14} />
                  Sales
                </span>
              </div>

              <div className="analytics-chart">
                {loading ? (
                  <p>Loading revenue data...</p>
                ) : chartData.length === 0 ? (
                  <p>No revenue data available.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 15, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="revenueGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#B69A75" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#B69A75" stopOpacity={0} />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#eee9e1"
                      />

                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8c867e", fontSize: 12 }}
                        dy={10}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8c867e", fontSize: 11 }}
                        tickFormatter={(value) => `₹${Math.round(value / 1000)}k`}
                        width={48}
                      />

                      <Tooltip
                        formatter={(value) => [
                          formatCurrency(Number(value)),
                          "Revenue",
                        ]}
                        contentStyle={{
                          border: "1px solid #e8e0d5",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />

                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#A88960"
                        strokeWidth={3}
                        fill="url(#revenueGradient)"
                        activeDot={{ r: 6, fill: "#A88960" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </article>

            <article className="analytics-panel analytics-orders-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Orders Overview</h3>
                  <p>Orders received during selected period</p>
                </div>
                <span className="analytics-panel-badge">
                  <ShoppingBag size={14} />
                  Orders
                </span>
              </div>

              <div className="analytics-chart">
                {loading ? (
                  <p>Loading orders data...</p>
                ) : chartData.length === 0 ? (
                  <p>No order data available.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 15, right: 5, left: -15, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#eee9e1"
                      />

                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8c867e", fontSize: 12 }}
                        dy={10}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8c867e", fontSize: 11 }}
                      />

                      <Tooltip
                        contentStyle={{
                          border: "1px solid #e8e0d5",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />

                      <Bar
                        dataKey="orders"
                        fill="#B69A75"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={34}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </article>
          </section>

          <section className="analytics-bottom-grid">
            <article className="analytics-panel analytics-category-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Sales by Category</h3>
                  <p>Category contribution to total sales</p>
                </div>
              </div>

              <div className="analytics-category-content">
                <div className="analytics-pie-chart">
                  {loading ? (
                    <p>Loading...</p>
                  ) : categoryData.length === 0 ? (
                    <p>No category data available.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={3}
                        >
                          {categoryData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={categoryColors[index % categoryColors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [`${value}%`, "Sales"]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="analytics-category-legend">
                  {categoryData.map((category, index) => (
                    <div className="analytics-legend-row" key={category.name}>
                      <div className="analytics-legend-name">
                        <span
                          style={{
                            backgroundColor:
                              categoryColors[index % categoryColors.length],
                          }}
                        />
                        {category.name}
                      </div>
                      <strong>{category.value}%</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="analytics-panel analytics-products-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Top Selling Products</h3>
                  <p>Your best performing products</p>
                </div>
                <Link
                  href="/admin/products"
                  className="analytics-view-all"
                >
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="analytics-product-list">
                {loading ? (
                  <p>Loading products...</p>
                ) : products.length === 0 ? (
                  <p>No product sales available.</p>
                ) : (
                  products.map((product, index) => (
                    <div
                      className="analytics-product-row"
                      key={product.productId ?? index}
                    >
                      {/*
                        Existing product row layout preserved.
                      */}
                      <span className="analytics-product-rank">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="analytics-product-image"
                        />
                      ) : (
                        <div className="analytics-product-image" />
                      )}

                      <div className="analytics-product-info">
                        <h4>{product.name}</h4>
                        <p>{product.category}</p>
                      </div>

                      <div className="analytics-product-sales">
                        <strong>{product.quantity} sold</strong>
                        <span>{formatCurrency(product.revenue)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </article>
          </section>

          <footer className="analytics-footer">
            <p>
              © 2026 VELORA. Developed under <strong>SK Solution</strong>.
            </p>
            <span>Analytics Dashboard</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
