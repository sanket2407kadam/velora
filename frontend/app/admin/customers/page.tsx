"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  Mail,
  Phone,
  MapPin,
  UserRound,
  IndianRupee,
  ShoppingCart,
  MoreHorizontal,
} from "lucide-react";
import "./globals.css";

const API_URL = "http://localhost:8080/api/admin/customers";

type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  joined: string;
  orders: number;
  spent: number;
  status: "Active" | "Inactive";
};

type CustomerApiResponse = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  joinedAt: string | null;
  orders: number;
  spent: number | string | null;
  active: boolean;
};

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

const formatDate = (date: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const mapCustomer = (customer: CustomerApiResponse): Customer => ({
  id: customer.id,
  name: customer.name || "Unknown Customer",
  email: customer.email || "—",
  phone: customer.phone || "—",
  city: customer.city || "—",
  joined: formatDate(customer.joinedAt),
  orders: customer.orders ?? 0,
  spent: Number(customer.spent ?? 0),
  status: customer.active ? "Active" : "Inactive",
});

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // FETCH CUSTOMERS
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("veloraToken");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch(API_URL, {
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
        throw new Error("Unable to load customers. Please try again.");
      }

      const data: CustomerApiResponse[] = await response.json();

      const mappedCustomers = data.map(mapCustomer);

      setCustomers(mappedCustomers);
    } catch (err) {
      console.error("Customers fetch error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading customers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  // SEARCH AND FILTER
  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const value = search.toLowerCase().trim();

      const matchesSearch =
        customer.name.toLowerCase().includes(value) ||
        customer.email.toLowerCase().includes(value) ||
        customer.phone.toLowerCase().includes(value);

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      const matchesCity =
        cityFilter === "All" || customer.city === cityFilter;

      return matchesSearch && matchesStatus && matchesCity;
    });
  }, [customers, search, statusFilter, cityFilter]);

  // DYNAMIC CITY FILTER OPTIONS
  const cities = useMemo(() => {
    return Array.from(
      new Set(
        customers
          .map((customer) => customer.city)
          .filter((city) => city && city !== "—")
      )
    ).sort();
  }, [customers]);

  // DASHBOARD STATS
  const totalSpent = customers.reduce(
    (sum, customer) => sum + customer.spent,
    0
  );

  const activeCount = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const totalOrders = customers.reduce(
    (sum, customer) => sum + customer.orders,
    0
  );

  // UPDATE CUSTOMER STATUS
  const updateStatus = async (id: number) => {
    if (updatingId !== null) return;

    const customer = customers.find((item) => item.id === id);

    if (!customer) return;

    setUpdatingId(id);
    setActionError("");

    try {
      const token = localStorage.getItem("veloraToken");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const newStatus = customer.status !== "Active";

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          active: newStatus,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("veloraToken");
        localStorage.removeItem("veloraUser");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to update customer status.");
      }

      const updatedData: CustomerApiResponse = await response.json();
      const updatedCustomer = mapCustomer(updatedData);

      setCustomers((current) =>
        current.map((item) =>
          item.id === id ? updatedCustomer : item
        )
      );

      setSelectedCustomer((current) =>
        current && current.id === id ? updatedCustomer : current
      );
    } catch (err) {
      console.error("Customer status update error:", err);

      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to update customer status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // EXPORT CSV
  const exportCustomers = () => {
    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "City",
      "Joined",
      "Orders",
      "Total Spent",
      "Status",
    ];

    const rows = filteredCustomers.map((customer) => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
      customer.city,
      customer.joined,
      customer.orders,
      customer.spent,
      customer.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "velora-customers.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  // RESET FILTERS
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCityFilter("All");
  };

  return (
    <main className="customers-admin">
      <aside
        className={`customers-sidebar ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <Link href="/" className="customers-brand">
          VELORA<span>.</span>
          <small>ADMIN PANEL</small>
        </Link>

        <div className="customers-admin-profile">
          <div className="customers-avatar">A</div>

          <div>
            <strong>Administrator</strong>
            <span>Store Manager</span>
          </div>

          <MoreHorizontal size={18} />
        </div>

        <p className="customers-nav-heading">MAIN MENU</p>

        <nav className="customers-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`customers-nav-link ${
                  item.label === "Customers" ? "active" : ""
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="customers-sidebar-bottom">
          <Link href="/" className="customers-store-link">
            <Eye size={17} />
            View Store
          </Link>

          <p>VELORA © 2026</p>
        </div>
      </aside>

      <section className="customers-main">
        <header className="customers-topbar">
          <div className="customers-topbar-left">
            <button
              type="button"
              className="customers-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span>ADMINISTRATION / USERS</span>
              <h1>Customers</h1>
            </div>
          </div>

          <div className="customers-topbar-right">
            <button
              type="button"
              className="customers-bell"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="customers-topbar-user">
              <div className="customers-avatar">A</div>

              <div>
                <strong>Admin</strong>
                <span>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        <div className="customers-content">
          <section className="customers-page-heading">
            <div>
              <span className="customers-eyebrow">
                CUSTOMER RELATIONSHIPS
              </span>

              <h2>Customer Management</h2>

              <p>
                Manage customer profiles, engagement and purchase history.
              </p>
            </div>

            <button
              type="button"
              className="customers-export-button"
              onClick={exportCustomers}
              disabled={loading || customers.length === 0}
            >
              <Download size={16} />
              Export CSV
            </button>
          </section>

          <section className="customers-stats">
            <article>
              <div className="customers-stat-icon">
                <Users size={19} />
              </div>

              <span>Total Customers</span>
              <strong>{loading ? "—" : customers.length}</strong>
              <small>Registered customers</small>
            </article>

            <article>
              <div className="customers-stat-icon">
                <UserRound size={19} />
              </div>

              <span>Active Customers</span>
              <strong>{loading ? "—" : activeCount}</strong>
              <small>Currently active</small>
            </article>

            <article>
              <div className="customers-stat-icon">
                <ShoppingCart size={19} />
              </div>

              <span>Total Orders</span>
              <strong>{loading ? "—" : totalOrders}</strong>
              <small>Across all customers</small>
            </article>

            <article>
              <div className="customers-stat-icon">
                <IndianRupee size={19} />
              </div>

              <span>Total Spending</span>
              <strong>
                {loading ? "—" : formatPrice(totalSpent)}
              </strong>
              <small>Actual purchase data</small>
            </article>
          </section>

          <section className="customers-directory">
            <div className="customers-directory-heading">
              <div>
                <span className="customers-eyebrow">
                  CUSTOMER DATABASE
                </span>

                <h3>All Customers</h3>
              </div>

              <span>
                {loading ? "Loading..." : `${filteredCustomers.length} customers found`}
              </span>
            </div>

            <div className="customers-filters">
              <div className="customers-search">
                <Search size={17} />

                <input
                  type="search"
                  placeholder="Search name, email or phone..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by customer status"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <select
                value={cityFilter}
                onChange={(event) => setCityFilter(event.target.value)}
                aria-label="Filter by city"
              >
                <option value="All">All Cities</option>

                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="customers-reset"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>

            <div className="customers-table-wrap">
              {loading ? (
                <div className="customers-empty">
                  <Users size={35} />
                  <h3>Loading customers...</h3>
                  <p>Please wait while we fetch customer data.</p>
                </div>
              ) : error ? (
                <div className="customers-empty">
                  <Users size={35} />
                  <h3>Unable to load customers</h3>
                  <p>{error}</p>

                  <button
                    type="button"
                    onClick={() => void fetchCustomers()}
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  <table className="customers-table">
                    <thead>
                      <tr>
                        <th>CUSTOMER</th>
                        <th>CONTACT</th>
                        <th>LOCATION</th>
                        <th>JOINED</th>
                        <th>ORDERS</th>
                        <th>TOTAL SPENT</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredCustomers.map((customer) => (
                        <tr key={customer.id}>
                          <td>
                            <div className="customers-name-cell">
                              <div className="customers-initial">
                                {customer.name.charAt(0)}
                              </div>

                              <div>
                                <strong>{customer.name}</strong>
                                <span>Customer #{customer.id}</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="customers-contact">
                              <span>
                                <Mail size={12} /> {customer.email}
                              </span>

                              <span>
                                <Phone size={12} /> {customer.phone}
                              </span>
                            </div>
                          </td>

                          <td>{customer.city}</td>
                          <td>{customer.joined}</td>
                          <td>{customer.orders}</td>

                          <td className="customers-spent">
                            {formatPrice(customer.spent)}
                          </td>

                          <td>
                            <span
                              className={`customers-status ${customer.status.toLowerCase()}`}
                            >
                              {customer.status}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="customers-view-button"
                              onClick={() => {
                                setSelectedCustomer(customer);
                                setActionError("");
                              }}
                              aria-label={`View ${customer.name}`}
                            >
                              <Eye size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filteredCustomers.length === 0 && (
                    <div className="customers-empty">
                      <Users size={35} />
                      <h3>No customers found</h3>
                      <p>Try changing your search or filters.</p>

                      <button type="button" onClick={resetFilters}>
                        Clear Filters
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          <footer className="customers-footer">
            <span>© 2026 VELORA. Developed under SK Solution.</span>
            <span>CUSTOMER MANAGEMENT</span>
          </footer>
        </div>
      </section>

      {selectedCustomer && (
        <div
          className="customers-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
              setActionError("");
            }
          }}
        >
          <section
            className="customers-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-modal-title"
          >
            <div className="customers-modal-heading">
              <div>
                <span className="customers-eyebrow">
                  CUSTOMER PROFILE
                </span>

                <h2 id="customer-modal-title">
                  {selectedCustomer.name}
                </h2>

                <p>Customer #{selectedCustomer.id}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  setActionError("");
                }}
                aria-label="Close customer profile"
              >
                <X size={21} />
              </button>
            </div>

            <div className="customers-profile-summary">
              <div className="customers-profile-avatar">
                {selectedCustomer.name.charAt(0)}
              </div>

              <div>
                <strong>{selectedCustomer.name}</strong>

                <span>
                  <span
                    className={`customers-status ${selectedCustomer.status.toLowerCase()}`}
                  >
                    {selectedCustomer.status}
                  </span>
                </span>
              </div>
            </div>

            <div className="customers-detail-section">
              <h3>Contact Information</h3>

              <div className="customers-detail-grid">
                <div>
                  <Mail size={15} />
                  <span>Email Address</span>
                  <strong>{selectedCustomer.email}</strong>
                </div>

                <div>
                  <Phone size={15} />
                  <span>Phone Number</span>
                  <strong>{selectedCustomer.phone}</strong>
                </div>

                <div>
                  <MapPin size={15} />
                  <span>City</span>
                  <strong>{selectedCustomer.city}</strong>
                </div>

                <div>
                  <UserRound size={15} />
                  <span>Joined Date</span>
                  <strong>{selectedCustomer.joined}</strong>
                </div>
              </div>
            </div>

            <div className="customers-detail-section">
              <h3>Purchase Summary</h3>

              <div className="customers-purchase-summary">
                <div>
                  <span>Total Orders</span>
                  <strong>{selectedCustomer.orders}</strong>
                </div>

                <div>
                  <span>Total Spending</span>
                  <strong>{formatPrice(selectedCustomer.spent)}</strong>
                </div>
              </div>
            </div>

            <div className="customers-detail-section">
              <h3>Account Status</h3>

              <p className="customers-status-description">
                Manage this customer&apos;s account access.
              </p>

              {actionError && (
                <p role="alert">{actionError}</p>
              )}

              <button
                type="button"
                className="customers-status-toggle"
                onClick={() => void updateStatus(selectedCustomer.id)}
                disabled={updatingId === selectedCustomer.id}
              >
                {updatingId === selectedCustomer.id
                  ? "Updating..."
                  : selectedCustomer.status === "Active"
                    ? "Deactivate Customer"
                    : "Activate Customer"}
              </button>
            </div>

            <div className="customers-modal-actions">
              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  setActionError("");
                }}
              >
                Close Profile
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}