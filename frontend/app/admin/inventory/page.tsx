
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Plus,
  Minus,
  AlertTriangle,
  X,
  Menu,
  Warehouse,
} from "lucide-react";
import "./globals.css";

const API_URL = "http://localhost:8080";

type InventoryItem = {
  id: number;
  name: string;
  category: string;
  size: string;
  color: string;
  stock: number;
  price: number;
};

type ProductResponse = {
  id: number;
  name: string;
  category: string;
  size: string;
  color: string;
  stock: number;
  price: number;
  discountPrice?: number | null;
};

export default function InventoryPage() {
  const router = useRouter();

  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedItem, setSelectedItem] =
    useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState("0");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const lowStockLimit = 5;

  // Category formatting
  function formatCategory(value: string) {
    return value
      .split("_")
      .map((word) =>
        word.charAt(0) + word.slice(1).toLowerCase()
      )
      .join(" ")
      .replace("T Shirts", "T-Shirts");
  }

  // Fetch inventory from backend
  async function fetchInventory() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("veloraToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/admin/products`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("veloraToken");
        localStorage.removeItem("veloraUser");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to fetch inventory records.");
      }

      const data: ProductResponse[] = await response.json();

      const formattedData: InventoryItem[] = data.map((product) => ({
        id: product.id,
        name: product.name,
        category: formatCategory(product.category || ""),
        size: product.size || "-",
        color: product.color || "-",
        stock: Number(product.stock ?? 0),
        price: Number(product.price ?? 0),
      }));

      setInventory(formattedData);
    } catch (err) {
      console.error("Inventory fetch error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading inventory."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInventory();
  }, []);

  // Inventory statistics
  const totalUnits = inventory.reduce(
    (sum, item) => sum + item.stock,
    0
  );

  const lowStock = inventory.filter(
    (item) => item.stock > 0 && item.stock <= lowStockLimit
  ).length;

  const outOfStock = inventory.filter(
    (item) => item.stock === 0
  ).length;

  // Dynamic categories
  const categories = useMemo(
    () => [...new Set(inventory.map((item) => item.category))].sort(),
    [inventory]
  );

  // Search and filters
  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(searchValue) ||
        String(item.id).includes(searchValue);

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesStock =
        stockFilter === "All" ||
        (stockFilter === "In Stock" &&
          item.stock > lowStockLimit) ||
        (stockFilter === "Low Stock" &&
          item.stock > 0 &&
          item.stock <= lowStockLimit) ||
        (stockFilter === "Out of Stock" &&
          item.stock === 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock
      );
    });
  }, [inventory, search, category, stockFilter]);

  // Open stock update modal
  function openUpdate(item: InventoryItem) {
    setSelectedItem(item);
    setQuantity(String(item.stock));
    setMessage("");
  }

  // Update stock through backend
  async function updateStock() {
    const newQuantity = Number(quantity);

    if (
      !selectedItem ||
      !Number.isInteger(newQuantity) ||
      newQuantity < 0
    ) {
      setMessage("Please enter a valid stock quantity.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const token = localStorage.getItem("veloraToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/admin/inventory/${selectedItem.id}/stock`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            stock: newQuantity,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("veloraToken");
        localStorage.removeItem("veloraUser");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.message || "Unable to update stock quantity."
        );
      }

      const updatedProduct = await response.json();

      setInventory((current) =>
        current.map((item) =>
          item.id === selectedItem.id
            ? {
                ...item,
                stock: Number(updatedProduct.stock),
              }
            : item
        )
      );

      setSelectedItem(null);
      setMessage("");
    } catch (err) {
      console.error("Stock update error:", err);

      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating stock."
      );
    } finally {
      setSaving(false);
    }
  }

  // Export CSV
  function exportCSV() {
    const headers = [
      "Product",
      "Product ID",
      "Category",
      "Size",
      "Color",
      "Stock",
      "Price",
    ];

    const rows = filteredInventory.map((item) => [
      item.name,
      item.id,
      item.category,
      item.size,
      item.color,
      item.stock,
      item.price,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "velora-inventory.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  function getStockStatus(stock: number) {
    if (stock === 0) return "out";
    if (stock <= lowStockLimit) return "low";
    return "available";
  }

  return (
    <div className="inventory-admin">
      <aside
        className={`inventory-sidebar ${
          mobileMenu ? "open" : ""
        }`}
      >
        <div className="inventory-brand">
          <span>VELORA</span>
          <small>ADMINISTRATION</small>
        </div>

        <div className="inventory-nav-label">
          WORKSPACE
        </div>

        <nav className="inventory-nav">
          <Link href="/admin" className="inventory-nav-link">
            <LayoutDashboard size={18} /> Dashboard
          </Link>

          <Link
            href="/admin/products"
            className="inventory-nav-link"
          >
            <Package size={18} /> Products
          </Link>

          <Link
            href="/admin/categories"
            className="inventory-nav-link"
          >
            <Tags size={18} /> Categories
          </Link>

          <Link
            href="/admin/orders"
            className="inventory-nav-link"
          >
            <ShoppingBag size={18} /> Orders
          </Link>

          <Link
            href="/admin/customers"
            className="inventory-nav-link"
          >
            <Users size={18} /> Customers
          </Link>

          <Link
            href="/admin/inventory"
            className="inventory-nav-link active"
          >
            <Boxes size={18} /> Inventory
          </Link>

          <Link
            href="/admin/coupons"
            className="inventory-nav-link"
          >
            <TicketPercent size={18} /> Coupons
          </Link>

          <Link
            href="/admin/returns"
            className="inventory-nav-link"
          >
            <RotateCcw size={18} /> Returns
          </Link>

          <Link
            href="/admin/analytics"
            className="inventory-nav-link"
          >
            <ChartNoAxesCombined size={18} /> Analytics
          </Link>
        </nav>

        <div className="inventory-sidebar-bottom">
          <Warehouse size={20} />
          <div>
            <strong>VELORA STORE</strong>
            <span>Inventory Control</span>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="inventory-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <main className="inventory-main">
        <header className="inventory-topbar">
          <button
            className="inventory-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            <Menu size={21} />
          </button>

          <div>
            <span className="inventory-top-label">
              STORE MANAGEMENT
            </span>
            <h2>Inventory</h2>
          </div>

          <div className="inventory-admin-profile">
            <div className="inventory-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Store Admin</span>
            </div>
          </div>
        </header>

        <section className="inventory-content">
          <div className="inventory-heading">
            <div>
              <span className="inventory-eyebrow">
                STOCK CONTROL
              </span>
              <h1>Inventory Management</h1>
              <p>
                Monitor product availability and manage your stock levels.
              </p>
            </div>

            <button
              className="inventory-export"
              onClick={exportCSV}
              disabled={loading || inventory.length === 0}
            >
              <Download size={17} /> Export CSV
            </button>
          </div>

          <div className="inventory-stats">
            <article className="inventory-stat-card">
              <div className="inventory-stat-icon">
                <Boxes size={20} />
              </div>
              <span>Total Stock Units</span>
              <strong>
                {totalUnits.toLocaleString("en-IN")}
              </strong>
              <small>Across all products</small>
            </article>

            <article className="inventory-stat-card">
              <div className="inventory-stat-icon">
                <Package size={20} />
              </div>
              <span>Product Variants</span>
              <strong>{inventory.length}</strong>
              <small>Tracked inventory entries</small>
            </article>

            <article className="inventory-stat-card warning">
              <div className="inventory-stat-icon">
                <AlertTriangle size={20} />
              </div>
              <span>Low Stock</span>
              <strong>{lowStock}</strong>
              <small>Need restocking</small>
            </article>

            <article className="inventory-stat-card danger">
              <div className="inventory-stat-icon">
                <X size={20} />
              </div>
              <span>Out of Stock</span>
              <strong>{outOfStock}</strong>
              <small>Currently unavailable</small>
            </article>
          </div>

          <section className="inventory-panel">
            <div className="inventory-panel-heading">
              <div>
                <h3>Stock Overview</h3>
                <p>
                  Manage your products and available quantities.
                </p>
              </div>

              <span className="inventory-record-count">
                {filteredInventory.length} records
              </span>
            </div>

            <div className="inventory-filters">
              <div className="inventory-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search product or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">All Categories</option>

                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                aria-label="Filter by stock status"
              >
                <option value="All">All Stock Status</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>

            <div className="inventory-table-wrap">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>PRODUCT ID</th>
                    <th>CATEGORY</th>
                    <th>VARIANT</th>
                    <th>PRICE</th>
                    <th>AVAILABLE STOCK</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="inventory-empty">
                        Loading inventory...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={8} className="inventory-empty">
                        {error}
                        <button
                          className="inventory-update-button"
                          onClick={fetchInventory}
                          style={{ marginLeft: "12px" }}
                        >
                          Retry
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <>
                      {filteredInventory.map((item) => {
                        const status = getStockStatus(item.stock);

                        return (
                          <tr key={item.id}>
                            <td>
                              <strong className="inventory-product-name">
                                {item.name}
                              </strong>
                            </td>

                            <td className="inventory-sku">
                              #{item.id}
                            </td>

                            <td>{item.category}</td>

                            <td>
                              <span className="inventory-variant">
                                {item.size} / {item.color}
                              </span>
                            </td>

                            <td>
                              ₹{item.price.toLocaleString("en-IN")}
                            </td>

                            <td>
                              <strong className="inventory-stock-number">
                                {item.stock}
                              </strong>
                            </td>

                            <td>
                              <span
                                className={`inventory-status ${status}`}
                              >
                                <span />
                                {status === "available"
                                  ? "In Stock"
                                  : status === "low"
                                    ? "Low Stock"
                                    : "Out of Stock"}
                              </span>
                            </td>

                            <td>
                              <button
                                className="inventory-update-button"
                                onClick={() => openUpdate(item)}
                              >
                                Update
                              </button>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredInventory.length === 0 && (
                        <tr>
                          <td
                            colSpan={8}
                            className="inventory-empty"
                          >
                            No inventory records found.
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            <div className="inventory-table-footer">
              Showing {filteredInventory.length} of{" "}
              {inventory.length} inventory records
            </div>
          </section>

          <div className="inventory-note">
            <AlertTriangle size={18} />
            <p>
              <strong>Stock alert:</strong> Products with 5 or fewer
              units are marked as low stock. Update quantities regularly
              to avoid unavailable products.
            </p>
          </div>

          <footer className="inventory-footer">
            © 2026 VELORA. Developed under SK Solution.
          </footer>
        </section>
      </main>

      {selectedItem && (
        <div
          className="inventory-modal-backdrop"
          onClick={() => !saving && setSelectedItem(null)}
        >
          <div
            className="inventory-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <div>
                <span>STOCK ADJUSTMENT</span>
                <h3>Update Inventory</h3>
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                aria-label="Close modal"
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <div className="inventory-modal-product">
              <strong>{selectedItem.name}</strong>
              <span>Product ID: #{selectedItem.id}</span>
              <small>
                Size: {selectedItem.size} · Color: {selectedItem.color}
              </small>
            </div>

            <label className="inventory-quantity-label">
              Available quantity
            </label>

            <div className="inventory-quantity-control">
              <button
                onClick={() =>
                  setQuantity(
                    String(Math.max(0, Number(quantity || 0) - 1))
                  )
                }
                aria-label="Decrease quantity"
                disabled={saving}
              >
                <Minus size={17} />
              </button>

              <input
                type="number"
                min="0"
                step="1"
                value={quantity}
                disabled={saving}
                onChange={(e) => setQuantity(e.target.value)}
              />

              <button
                onClick={() =>
                  setQuantity(String(Number(quantity || 0) + 1))
                }
                aria-label="Increase quantity"
                disabled={saving}
              >
                <Plus size={17} />
              </button>
            </div>

            {message && (
              <p className="inventory-modal-error">
                {message}
              </p>
            )}

            <div className="inventory-modal-actions">
              <button
                className="inventory-cancel"
                onClick={() => setSelectedItem(null)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="inventory-save"
                onClick={updateStock}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
