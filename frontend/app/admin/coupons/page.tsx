
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Tags,
  Boxes,
  TicketPercent,
  RotateCcw,
  ChartNoAxesCombined,
  Search,
  Plus,
  Download,
  X,
  Menu,
  Pencil,
  Trash2,
  Copy,
  CalendarDays,
  Percent,
  Check,
  Tag,
} from "lucide-react";
import "./globals.css";

const API_URL = "http://localhost:8080";

type Coupon = {
  id: number;
  code: string;
  description: string;
  type: "Percentage" | "Fixed";
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  used: number;
  expiry: string;
  active: boolean;
};

type CouponResponse = {
  id: number;
  code: string;
  description: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  used: number;
  expiry: string;
  active: boolean;
};

const emptyForm = {
  code: "",
  description: "",
  type: "Percentage" as "Percentage" | "Fixed",
  value: "",
  minOrder: "",
  maxDiscount: "",
  usageLimit: "",
  expiry: "",
};

function mapCoupon(data: CouponResponse): Coupon {
  return {
    id: data.id,
    code: data.code,
    description: data.description,
    type: data.type === "PERCENTAGE" ? "Percentage" : "Fixed",
    value: Number(data.value),
    minOrder: Number(data.minOrder),
    maxDiscount: Number(data.maxDiscount),
    usageLimit: Number(data.usageLimit),
    used: Number(data.used ?? 0),
    expiry: data.expiry,
    active: data.active,
  };
}

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("veloraToken");
}

async function getErrorMessage(response: Response) {
  try {
    const data = await response.json();
    return (
      data.message ||
      data.detail ||
      data.error ||
      "Something went wrong. Please try again."
    );
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch coupons from backend
  async function fetchCoupons() {
    try {
      setLoading(true);

      const token = getToken();

      if (!token) {
        setNotice("Please login as administrator to manage coupons.");
        setCoupons([]);
        return;
      }

      const response = await fetch(`${API_URL}/api/admin/coupons`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data: CouponResponse[] = await response.json();
      setCoupons(data.map(mapCoupon));
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : "Unable to load coupons from server."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCoupons();
  }, []);

  const activeCount = coupons.filter((coupon) => coupon.active).length;
  const totalUses = coupons.reduce((sum, coupon) => sum + coupon.used, 0);
  const totalCoupons = coupons.length;

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const matchesSearch =
        coupon.code.toLowerCase().includes(search.toLowerCase()) ||
        coupon.description.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && coupon.active) ||
        (statusFilter === "Inactive" && !coupon.active);

      return matchesSearch && matchesStatus;
    });
  }, [coupons, search, statusFilter]);

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  }

  function openEditModal(coupon: Coupon) {
    setEditingId(coupon.id);

    setForm({
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      value: String(coupon.value),
      minOrder: String(coupon.minOrder),
      maxDiscount: String(coupon.maxDiscount),
      usageLimit: String(coupon.usageLimit),
      expiry: coupon.expiry,
    });

    setError("");
    setShowModal(true);
  }

  // Create / Update coupon
  async function saveCoupon(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    const code = form.code.trim().toUpperCase();
    const value = Number(form.value);
    const minOrder = Number(form.minOrder);
    const maxDiscount = Number(form.maxDiscount);
    const usageLimit = Number(form.usageLimit);

    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
      setError(
        "Coupon code must be 3–20 characters (letters, numbers, _ or -)."
      );
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter coupon description.");
      return;
    }

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (form.type === "Percentage" && value > 100)
    ) {
      setError(
        form.type === "Percentage"
          ? "Percentage must be between 1 and 100."
          : "Enter a valid discount amount."
      );
      return;
    }

    if (
      !Number.isFinite(minOrder) ||
      minOrder < 0 ||
      !Number.isFinite(maxDiscount) ||
      maxDiscount < 0 ||
      !Number.isInteger(usageLimit) ||
      usageLimit < 1
    ) {
      setError(
        "Enter valid minimum order, maximum discount and usage limit."
      );
      return;
    }

    if (!form.expiry) {
      setError("Please select an expiry date.");
      return;
    }

    const duplicate = coupons.some(
      (coupon) =>
        coupon.code.toLowerCase() === code.toLowerCase() &&
        coupon.id !== editingId
    );

    if (duplicate) {
      setError("This coupon code already exists.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Please login as administrator.");
      }

      const payload = {
        code,
        description: form.description.trim(),
        type: form.type === "Percentage" ? "PERCENTAGE" : "FIXED",
        value,
        minOrder,
        maxDiscount,
        usageLimit,
        expiry: form.expiry,
      };

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/admin/coupons/${editingId}`
          : `${API_URL}/api/admin/coupons`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      await fetchCoupons();

      setNotice(
        isEditing
          ? "Coupon updated successfully."
          : "New coupon created successfully."
      );

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save coupon."
      );
    } finally {
      setSaving(false);
    }
  }

  // Activate / Deactivate coupon
  async function toggleStatus(id: number) {
    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please login as administrator.");
      }

      const coupon = coupons.find((item) => item.id === id);

      if (!coupon) return;

      const response = await fetch(
        `${API_URL}/api/admin/coupons/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            active: !coupon.active,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const updatedCoupon: CouponResponse = await response.json();

      setCoupons((current) =>
        current.map((item) =>
          item.id === id ? mapCoupon(updatedCoupon) : item
        )
      );

      setNotice("Coupon status updated successfully.");
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Unable to update coupon status."
      );
    }
  }

  // Delete coupon
  async function deleteCoupon(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this coupon?"
    );

    if (!confirmed) return;

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please login as administrator.");
      }

      const response = await fetch(`${API_URL}/api/admin/coupons/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setCoupons((current) =>
        current.filter((coupon) => coupon.id !== id)
      );

      setNotice("Coupon deleted successfully.");
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Unable to delete coupon."
      );
    }
  }

  async function copyCoupon(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setNotice(`${code} copied to clipboard.`);
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  }

  // Export CSV
  function exportCSV() {
    const headers = [
      "Code",
      "Description",
      "Discount Type",
      "Value",
      "Minimum Order",
      "Maximum Discount",
      "Usage Limit",
      "Used",
      "Expiry",
      "Status",
    ];

    const rows = filteredCoupons.map((coupon) => [
      coupon.code,
      coupon.description,
      coupon.type,
      coupon.value,
      coupon.minOrder,
      coupon.maxDiscount,
      coupon.usageLimit,
      coupon.used,
      coupon.expiry,
      coupon.active ? "Active" : "Inactive",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "velora-coupons.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="coupons-admin">
      <aside className={`coupons-sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="coupons-brand">
          <span>VELORA</span>
          <small>ADMINISTRATION</small>
        </div>

        <div className="coupons-nav-label">WORKSPACE</div>

        <nav className="coupons-nav">
          <Link href="/admin" className="coupons-nav-link">
            <LayoutDashboard size={18} /> Dashboard
          </Link>

          <Link href="/admin/products" className="coupons-nav-link">
            <Package size={18} /> Products
          </Link>

          <Link href="/admin/categories" className="coupons-nav-link">
            <Tags size={18} /> Categories
          </Link>

          <Link href="/admin/orders" className="coupons-nav-link">
            <ShoppingBag size={18} /> Orders
          </Link>

          <Link href="/admin/customers" className="coupons-nav-link">
            <Users size={18} /> Customers
          </Link>

          <Link href="/admin/inventory" className="coupons-nav-link">
            <Boxes size={18} /> Inventory
          </Link>

          <Link href="/admin/coupons" className="coupons-nav-link active">
            <TicketPercent size={18} /> Coupons
          </Link>

          <Link href="/admin/returns" className="coupons-nav-link">
            <RotateCcw size={18} /> Returns
          </Link>

          <Link href="/admin/analytics" className="coupons-nav-link">
            <ChartNoAxesCombined size={18} /> Analytics
          </Link>
        </nav>

        <div className="coupons-sidebar-bottom">
          <Tag size={20} />
          <div>
            <strong>VELORA STORE</strong>
            <span>Discount Management</span>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="coupons-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <main className="coupons-main">
        <header className="coupons-topbar">
          <button
            className="coupons-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            <Menu size={21} />
          </button>

          <div>
            <span className="coupons-top-label">STORE MANAGEMENT</span>
            <h2>Coupons</h2>
          </div>

          <div className="coupons-admin-profile">
            <div className="coupons-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Store Admin</span>
            </div>
          </div>
        </header>

        <section className="coupons-content">
          <div className="coupons-heading">
            <div>
              <span className="coupons-eyebrow">PROMOTIONS & OFFERS</span>
              <h1>Coupons Management</h1>
              <p>
                Create discount codes and manage promotional campaigns.
              </p>
            </div>

            <div className="coupons-heading-actions">
              <button className="coupons-export" onClick={exportCSV}>
                <Download size={16} /> Export CSV
              </button>

              <button className="coupons-create" onClick={openCreateModal}>
                <Plus size={17} /> Create Coupon
              </button>
            </div>
          </div>

          {notice && (
            <div className="coupons-notice">
              <Check size={16} />
              <span>{notice}</span>
              <button
                onClick={() => setNotice("")}
                aria-label="Dismiss"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <div className="coupons-stats">
            <article className="coupons-stat-card">
              <div className="coupons-stat-icon">
                <TicketPercent size={20} />
              </div>
              <span>Total Coupons</span>
              <strong>{totalCoupons}</strong>
              <small>All created discount codes</small>
            </article>

            <article className="coupons-stat-card">
              <div className="coupons-stat-icon">
                <Check size={20} />
              </div>
              <span>Active Coupons</span>
              <strong>{activeCount}</strong>
              <small>Currently enabled</small>
            </article>

            <article className="coupons-stat-card">
              <div className="coupons-stat-icon">
                <Percent size={20} />
              </div>
              <span>Total Redemptions</span>
              <strong>{totalUses.toLocaleString("en-IN")}</strong>
              <small>Total coupon usage</small>
            </article>

            <article className="coupons-stat-card">
              <div className="coupons-stat-icon">
                <Tag size={20} />
              </div>
              <span>Inactive Coupons</span>
              <strong>{totalCoupons - activeCount}</strong>
              <small>Disabled campaigns</small>
            </article>
          </div>

          <section className="coupons-panel">
            <div className="coupons-panel-heading">
              <div>
                <h3>All Coupons</h3>
                <p>View and manage your store discount codes.</p>
              </div>

              <span>{filteredCoupons.length} coupons</span>
            </div>

            <div className="coupons-filters">
              <div className="coupons-search">
                <Search size={18} />
                <input
                  placeholder="Search coupon code or description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter coupon status"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="coupons-table-wrap">
              <table className="coupons-table">
                <thead>
                  <tr>
                    <th>COUPON</th>
                    <th>DISCOUNT</th>
                    <th>MIN. ORDER</th>
                    <th>USAGE</th>
                    <th>EXPIRY DATE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="coupons-empty">
                        Loading coupons...
                      </td>
                    </tr>
                  ) : (
                    <>
                      {filteredCoupons.map((coupon) => {
                        const usagePercent = Math.min(
                          100,
                          (coupon.used / coupon.usageLimit) * 100
                        );

                        return (
                          <tr key={coupon.id}>
                            <td>
                              <div className="coupons-code-cell">
                                <strong>{coupon.code}</strong>
                                <span>{coupon.description}</span>

                                <button
                                  onClick={() => copyCoupon(coupon.code)}
                                  aria-label={`Copy ${coupon.code}`}
                                >
                                  <Copy size={13} /> Copy
                                </button>
                              </div>
                            </td>

                            <td>
                              <strong className="coupons-discount">
                                {coupon.type === "Percentage"
                                  ? `${coupon.value}%`
                                  : `₹${coupon.value}`}
                              </strong>

                              <small className="coupons-discount-type">
                                {coupon.type}
                              </small>
                            </td>

                            <td>
                              ₹{coupon.minOrder.toLocaleString("en-IN")}
                            </td>

                            <td>
                              <div className="coupons-usage">
                                <div>
                                  <strong>{coupon.used}</strong>
                                  <span> / {coupon.usageLimit}</span>
                                </div>

                                <div className="coupons-progress">
                                  <span
                                    style={{ width: `${usagePercent}%` }}
                                  />
                                </div>
                              </div>
                            </td>

                            <td>
                              <div className="coupons-expiry">
                                <CalendarDays size={14} />
                                {new Date(
                                  `${coupon.expiry}T00:00:00`
                                ).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </div>
                            </td>

                            <td>
                              <button
                                className={`coupons-status ${
                                  coupon.active ? "active" : "inactive"
                                }`}
                                onClick={() => toggleStatus(coupon.id)}
                              >
                                <span />
                                {coupon.active ? "Active" : "Inactive"}
                              </button>
                            </td>

                            <td>
                              <div className="coupons-actions">
                                <button
                                  onClick={() => openEditModal(coupon)}
                                  aria-label="Edit coupon"
                                  title="Edit coupon"
                                >
                                  <Pencil size={15} />
                                </button>

                                <button
                                  className="delete"
                                  onClick={() => deleteCoupon(coupon.id)}
                                  aria-label="Delete coupon"
                                  title="Delete coupon"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredCoupons.length === 0 && (
                        <tr>
                          <td colSpan={7} className="coupons-empty">
                            No coupons found. Try another search or create a
                            coupon.
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            <div className="coupons-table-footer">
              Showing {filteredCoupons.length} of {coupons.length} coupons
            </div>
          </section>

          <footer className="coupons-footer">
            © 2026 VELORA. Developed under SK Solution.
          </footer>
        </section>
      </main>

      {showModal && (
        <div
          className="coupons-modal-backdrop"
          onClick={() => {
            if (!saving) setShowModal(false);
          }}
        >
          <div
            className="coupons-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="coupons-modal-header">
              <div>
                <span>DISCOUNT CAMPAIGN</span>
                <h3>
                  {editingId ? "Edit Coupon" : "Create New Coupon"}
                </h3>
              </div>

              <button
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveCoupon}>
              <div className="coupons-form-group">
                <label>Coupon Code *</label>
                <input
                  required
                  maxLength={20}
                  placeholder="e.g. WELCOME10"
                  value={form.code}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="coupons-form-group">
                <label>Description *</label>
                <input
                  required
                  placeholder="Short campaign description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              <div className="coupons-form-row">
                <div className="coupons-form-group">
                  <label>Discount Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as "Percentage" | "Fixed",
                      })
                    }
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div className="coupons-form-group">
                  <label>
                    {form.type === "Percentage"
                      ? "Discount Percentage *"
                      : "Discount Amount *"}
                  </label>

                  <input
                    required
                    type="number"
                    min="0.01"
                    max={form.type === "Percentage" ? 100 : undefined}
                    step="0.01"
                    value={form.value}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        value: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="coupons-form-row">
                <div className="coupons-form-group">
                  <label>Minimum Order (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.minOrder}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        minOrder: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="coupons-form-group">
                  <label>Maximum Discount (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.maxDiscount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        maxDiscount: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="coupons-form-row">
                <div className="coupons-form-group">
                  <label>Usage Limit *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.usageLimit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        usageLimit: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="coupons-form-group">
                  <label>Expiry Date *</label>
                  <input
                    required
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.expiry}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        expiry: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {error && (
                <p className="coupons-form-error">{error}</p>
              )}

              <div className="coupons-modal-actions">
                <button
                  type="button"
                  className="coupons-cancel"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="coupons-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
