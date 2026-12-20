
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  Download,
  Menu,
  X,
  Eye,
  Check,
  XCircle,
  Clock,
  IndianRupee,
  PackageCheck,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import "./globals.css";

const API_URL = "http://localhost:8080";

type ReturnStatus = "Pending" | "Approved" | "Rejected" | "Completed";
type RefundStatus = "Not Initiated" | "Processing" | "Refunded";

type ReturnRequest = {
  id: string;
  orderId: string;
  customer: string;
  email: string;
  product: string;
  reason: string;
  details: string;
  quantity: number;
  amount: number;
  requestedDate: string;
  returnStatus: ReturnStatus;
  refundStatus: RefundStatus;
};

type ApiReturnRequest = {
  id: number;
  orderId: number;
  customer: string;
  email: string;
  product: string;
  reason: string;
  details: string | null;
  quantity: number;
  amount: number;
  requestedDate: string;
  returnStatus: string;
  refundStatus: string;
};

function formatReturnStatus(status: string): ReturnStatus {
  const value = status.toUpperCase();

  switch (value) {
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Rejected";
    case "COMPLETED":
      return "Completed";
    default:
      return "Pending";
  }
}

function formatRefundStatus(status: string): RefundStatus {
  const value = status.toUpperCase();

  switch (value) {
    case "PROCESSING":
      return "Processing";
    case "REFUNDED":
      return "Refunded";
    default:
      return "Not Initiated";
  }
}

function mapReturn(item: ApiReturnRequest): ReturnRequest {
  return {
    id: `RET-${item.id}`,
    orderId: `ORDER-${item.orderId}`,
    customer: item.customer,
    email: item.email,
    product: item.product,
    reason: item.reason,
    details: item.details || "No additional details provided.",
    quantity: item.quantity,
    amount: Number(item.amount),
    requestedDate: item.requestedDate,
    returnStatus: formatReturnStatus(item.returnStatus),
    refundStatus: formatRefundStatus(item.refundStatus),
  };
}

export default function ReturnsPage() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedReturn, setSelectedReturn] =
    useState<ReturnRequest | null>(null);

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const getToken = () => {
    return localStorage.getItem("veloraToken");
  };

  const fetchReturns = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Admin login required. Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/admin/returns`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error("Unauthorized. Please login with an admin account.");
      }

      if (!response.ok) {
        throw new Error("Failed to load return requests.");
      }

      const data: ApiReturnRequest[] = await response.json();

      setReturns(data.map(mapReturn));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading returns."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReturns();
  }, [fetchReturns]);

  const pendingCount = returns.filter(
    (item) => item.returnStatus === "Pending"
  ).length;

  const approvedCount = returns.filter(
    (item) => item.returnStatus === "Approved"
  ).length;

  const completedCount = returns.filter(
    (item) => item.returnStatus === "Completed"
  ).length;

  const refundedAmount = returns
    .filter((item) => item.refundStatus === "Refunded")
    .reduce((sum, item) => sum + item.amount, 0);

  const filteredReturns = useMemo(() => {
    return returns.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        item.id.toLowerCase().includes(searchText) ||
        item.orderId.toLowerCase().includes(searchText) ||
        item.customer.toLowerCase().includes(searchText) ||
        item.email.toLowerCase().includes(searchText) ||
        item.product.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || item.returnStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [returns, search, statusFilter]);

  async function updateReturnStatus(
    id: string,
    status: "Approved" | "Rejected"
  ) {
    const numericId = id.replace("RET-", "");

    const endpoint =
      status === "Approved" ? "approve" : "reject";

    await performAction(
      `${API_URL}/api/admin/returns/${numericId}/${endpoint}`,
      `Return request ${id} ${status.toLowerCase()} successfully.`
    );
  }

  async function updateRefundStatus(
    id: string,
    status: RefundStatus
  ) {
    const numericId = id.replace("RET-", "");

    const endpoint =
      status === "Processing"
        ? "refund-processing"
        : "refunded";

    await performAction(
      `${API_URL}/api/admin/returns/${numericId}/${endpoint}`,
      status === "Processing"
        ? `Refund for ${id} marked as processing.`
        : `Refund for ${id} marked as refunded.`
    );
  }

  async function performAction(url: string, successMessage: string) {
    try {
      setActionLoading(true);
      setError("");
      setNotice("");

      const token = getToken();

      if (!token) {
        throw new Error("Admin login required. Please login again.");
      }

      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to update return request.");
      }

      setSelectedReturn(null);
      setNotice(successMessage);

      await fetchReturns();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating."
      );
    } finally {
      setActionLoading(false);
    }
  }

  function exportCSV() {
    const headers = [
      "Return ID",
      "Order ID",
      "Customer",
      "Email",
      "Product",
      "Reason",
      "Quantity",
      "Amount",
      "Requested Date",
      "Return Status",
      "Refund Status",
    ];

    const rows = filteredReturns.map((item) => [
      item.id,
      item.orderId,
      item.customer,
      item.email,
      item.product,
      item.reason,
      item.quantity,
      item.amount,
      item.requestedDate,
      item.returnStatus,
      item.refundStatus,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "velora-returns.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  function statusClass(status: string) {
    return status.toLowerCase().replaceAll(" ", "-");
  }

  function formatDate(date: string) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="returns-admin">
      <aside className={`returns-sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="returns-brand">
          <span>VELORA</span>
          <small>ADMINISTRATION</small>
        </div>

        <div className="returns-nav-label">WORKSPACE</div>

        <nav className="returns-nav">
          <Link href="/admin" className="returns-nav-link">
            <LayoutDashboard size={18} /> Dashboard
          </Link>

          <Link href="/admin/products" className="returns-nav-link">
            <Package size={18} /> Products
          </Link>

          <Link href="/admin/categories" className="returns-nav-link">
            <Tags size={18} /> Categories
          </Link>

          <Link href="/admin/orders" className="returns-nav-link">
            <ShoppingBag size={18} /> Orders
          </Link>

          <Link href="/admin/customers" className="returns-nav-link">
            <Users size={18} /> Customers
          </Link>

          <Link href="/admin/inventory" className="returns-nav-link">
            <Boxes size={18} /> Inventory
          </Link>

          <Link href="/admin/coupons" className="returns-nav-link">
            <TicketPercent size={18} /> Coupons
          </Link>

          <Link href="/admin/returns" className="returns-nav-link active">
            <RotateCcw size={18} /> Returns
          </Link>

          <Link href="/admin/analytics" className="returns-nav-link">
            <ChartNoAxesCombined size={18} /> Analytics
          </Link>
        </nav>

        <div className="returns-sidebar-bottom">
          <RefreshCw size={20} />
          <div>
            <strong>VELORA STORE</strong>
            <span>Returns & Refunds</span>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="returns-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <main className="returns-main">
        <header className="returns-topbar">
          <button
            className="returns-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            <Menu size={21} />
          </button>

          <div>
            <span className="returns-top-label">STORE MANAGEMENT</span>
            <h2>Returns & Refunds</h2>
          </div>

          <div className="returns-admin-profile">
            <div className="returns-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Store Admin</span>
            </div>
          </div>
        </header>

        <section className="returns-content">
          <div className="returns-heading">
            <div>
              <span className="returns-eyebrow">CUSTOMER SERVICE</span>
              <h1>Returns & Refunds</h1>
              <p>Review return requests and manage refund progress.</p>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="returns-export"
                onClick={fetchReturns}
                disabled={loading}
              >
                <RefreshCw size={17} /> Refresh
              </button>

              <button
                className="returns-export"
                onClick={exportCSV}
                disabled={filteredReturns.length === 0}
              >
                <Download size={17} /> Export CSV
              </button>
            </div>
          </div>

          {notice && (
            <div className="returns-notice">
              <Check size={16} />
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss">
                <X size={15} />
              </button>
            </div>
          )}

          {error && (
            <div className="returns-notice" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss">
                <X size={15} />
              </button>
            </div>
          )}

          <div className="returns-stats">
            <article className="returns-stat-card">
              <div className="returns-stat-icon">
                <RotateCcw size={20} />
              </div>
              <span>Total Requests</span>
              <strong>{returns.length}</strong>
              <small>All return requests</small>
            </article>

            <article className="returns-stat-card warning">
              <div className="returns-stat-icon">
                <Clock size={20} />
              </div>
              <span>Pending Review</span>
              <strong>{pendingCount}</strong>
              <small>Awaiting admin action</small>
            </article>

            <article className="returns-stat-card">
              <div className="returns-stat-icon">
                <PackageCheck size={20} />
              </div>
              <span>Approved Returns</span>
              <strong>{approvedCount}</strong>
              <small>Approved for processing</small>
            </article>

            <article className="returns-stat-card">
              <div className="returns-stat-icon">
                <IndianRupee size={20} />
              </div>
              <span>Refunded Amount</span>
              <strong>
                ₹{refundedAmount.toLocaleString("en-IN")}
              </strong>
              <small>{completedCount} completed returns</small>
            </article>
          </div>

          <section className="returns-panel">
            <div className="returns-panel-heading">
              <div>
                <h3>Return Requests</h3>
                <p>Manage customer return and refund requests.</p>
              </div>
              <span>{filteredReturns.length} requests</span>
            </div>

            <div className="returns-filters">
              <div className="returns-search">
                <Search size={18} />
                <input
                  placeholder="Search return, order, customer or product..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by return status"
              >
                <option value="All">All Return Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="returns-table-wrap">
              <table className="returns-table">
                <thead>
                  <tr>
                    <th>RETURN ID</th>
                    <th>CUSTOMER</th>
                    <th>PRODUCT</th>
                    <th>REASON</th>
                    <th>AMOUNT</th>
                    <th>RETURN STATUS</th>
                    <th>REFUND</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="returns-empty">
                        Loading return requests...
                      </td>
                    </tr>
                  ) : filteredReturns.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong className="returns-id">{item.id}</strong>
                        <small>{item.orderId}</small>
                      </td>

                      <td>
                        <strong className="returns-customer">
                          {item.customer}
                        </strong>
                        <small>{item.email}</small>
                      </td>

                      <td>{item.product}</td>
                      <td>{item.reason}</td>

                      <td>
                        <strong className="returns-amount">
                          ₹{item.amount.toLocaleString("en-IN")}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`returns-status ${statusClass(
                            item.returnStatus
                          )}`}
                        >
                          {item.returnStatus}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`returns-refund ${statusClass(
                            item.refundStatus
                          )}`}
                        >
                          {item.refundStatus}
                        </span>
                      </td>

                      <td>
                        <button
                          className="returns-view-button"
                          onClick={() => setSelectedReturn(item)}
                        >
                          <Eye size={15} /> View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {!loading && filteredReturns.length === 0 && (
                    <tr>
                      <td colSpan={8} className="returns-empty">
                        No return requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="returns-table-footer">
              Showing {filteredReturns.length} of {returns.length} return requests
            </div>
          </section>

          <div className="returns-note">
            <AlertCircle size={18} />
            <p>
              <strong>Refund reminder:</strong> Approving a return does not
              transfer money to the customer. Verify the returned item and
              process the actual refund through the payment provider.
            </p>
          </div>

          <footer className="returns-footer">
            © 2026 VELORA. Developed under SK Solution.
          </footer>
        </section>
      </main>

      {selectedReturn && (
        <div
          className="returns-modal-backdrop"
          onClick={() => !actionLoading && setSelectedReturn(null)}
        >
          <div
            className="returns-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="returns-modal-header">
              <div>
                <span>RETURN REQUEST DETAILS</span>
                <h3>{selectedReturn.id}</h3>
              </div>

              <button
                onClick={() => setSelectedReturn(null)}
                aria-label="Close modal"
                disabled={actionLoading}
              >
                <X size={20} />
              </button>
            </div>

            <div className="returns-detail-grid">
              <div>
                <span>Order ID</span>
                <strong>{selectedReturn.orderId}</strong>
              </div>

              <div>
                <span>Customer</span>
                <strong>{selectedReturn.customer}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedReturn.email}</strong>
              </div>

              <div>
                <span>Product</span>
                <strong>{selectedReturn.product}</strong>
              </div>

              <div>
                <span>Reason</span>
                <strong>{selectedReturn.reason}</strong>
              </div>

              <div>
                <span>Quantity</span>
                <strong>{selectedReturn.quantity}</strong>
              </div>

              <div>
                <span>Requested Date</span>
                <strong>{formatDate(selectedReturn.requestedDate)}</strong>
              </div>

              <div>
                <span>Requested Amount</span>
                <strong>
                  ₹{selectedReturn.amount.toLocaleString("en-IN")}
                </strong>
              </div>
            </div>

            <div className="returns-reason-box">
              <span>CUSTOMER MESSAGE</span>
              <p>{selectedReturn.details}</p>
            </div>

            <div className="returns-current-status">
              <div>
                <span>Return Status</span>
                <strong>{selectedReturn.returnStatus}</strong>
              </div>

              <div>
                <span>Refund Status</span>
                <strong>{selectedReturn.refundStatus}</strong>
              </div>
            </div>

            <div className="returns-modal-actions">
              {selectedReturn.returnStatus === "Pending" && (
                <>
                  <button
                    className="returns-reject"
                    disabled={actionLoading}
                    onClick={() =>
                      updateReturnStatus(selectedReturn.id, "Rejected")
                    }
                  >
                    <XCircle size={15} />
                    {actionLoading ? "Please wait..." : "Reject"}
                  </button>

                  <button
                    className="returns-approve"
                    disabled={actionLoading}
                    onClick={() =>
                      updateReturnStatus(selectedReturn.id, "Approved")
                    }
                  >
                    <Check size={15} />
                    {actionLoading ? "Please wait..." : "Approve Return"}
                  </button>
                </>
              )}

              {selectedReturn.returnStatus === "Approved" && (
                <>
                  {selectedReturn.refundStatus !== "Processing" &&
                    selectedReturn.refundStatus !== "Refunded" && (
                      <button
                        className="returns-processing"
                        disabled={actionLoading}
                        onClick={() =>
                          updateRefundStatus(
                            selectedReturn.id,
                            "Processing"
                          )
                        }
                      >
                        <RefreshCw size={15} /> Mark Processing
                      </button>
                    )}

                  {selectedReturn.refundStatus !== "Refunded" && (
                    <button
                      className="returns-approve"
                      disabled={actionLoading}
                      onClick={() =>
                        updateRefundStatus(
                          selectedReturn.id,
                          "Refunded"
                        )
                      }
                    >
                      <Check size={15} /> Mark Refunded
                    </button>
                  )}
                </>
              )}

              {(selectedReturn.returnStatus === "Rejected" ||
                selectedReturn.returnStatus === "Completed" ||
                selectedReturn.refundStatus === "Refunded") && (
                <button
                  className="returns-close"
                  onClick={() => setSelectedReturn(null)}
                  disabled={actionLoading}
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
