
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
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Menu,
  ImagePlus,
  Filter,
  MoreHorizontal,
} from "lucide-react";

import "./globals.css";

const API_URL = "http://localhost:8080/api/admin/products";

const categories = [
  { label: "Shirts", value: "SHIRTS" },
  { label: "T-Shirts", value: "T_SHIRTS" },
  { label: "Jeans", value: "JEANS" },
  { label: "Trousers", value: "TROUSERS" },
  { label: "Jackets", value: "JACKETS" },
  { label: "Hoodies", value: "HOODIES" },
  { label: "Blazers", value: "BLAZERS" },
  { label: "Suits", value: "SUITS" },
  { label: "Accessories", value: "ACCESSORIES" },
];

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  status: "Active" | "Draft";
  sizes: string;
  color: string;
  description?: string;
};

type ProductForm = Omit<Product, "id">;

const emptyForm: ProductForm = {
  name: "",
  category: "SHIRTS",
  price: 0,
  stock: 0,
  image: "",
  status: "Active",
  sizes: "S, M, L, XL",
  color: "",
  description: "",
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

function getCategoryLabel(value: string) {
  return categories.find((category) => category.value === value)?.label || value;
}

function mapProduct(item: any): Product {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    price: Number(item.price),
    stock: Number(item.stock),
    image: item.imageUrl || "",
    status: item.active ? "Active" : "Draft",
    sizes: item.size || "",
    color: item.color || "",
    description: item.description || "",
  };
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);

  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getToken = () => {
    return localStorage.getItem("veloraToken");
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("veloraToken");
    localStorage.removeItem("veloraUser");
    window.location.href = "/login";
  };

  const apiRequest = async (
    url: string,
    options: RequestInit = {}
  ) => {
    const token = getToken();

    if (!token) {
      handleUnauthorized();
      throw new Error("Please login as administrator.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (response.status === 401 || response.status === 403) {
      handleUnauthorized();
      throw new Error("Session expired or access denied.");
    }

    if (!response.ok) {
      let message = "Something went wrong.";

      try {
        const errorData = await response.json();
        message =
          errorData.message ||
          errorData.error ||
          message;
      } catch {
        message = response.statusText || message;
      }

      throw new Error(message);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  };

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setPageError("");

      const data = await apiRequest(API_URL);

      if (!Array.isArray(data)) {
        throw new Error("Invalid products response from server.");
      }

      setProducts(data.map(mapProduct));
    } catch (error) {
      if (error instanceof Error) {
        setPageError(error.message);
      } else {
        setPageError("Unable to load products.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        getCategoryLabel(product.category)
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        product.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const activeCount = products.filter(
    (product) => product.status === "Active"
  ).length;

  const lowStockCount = products.filter(
    (product) => product.stock > 0 && product.stock <= 10
  ).length;

  const outOfStockCount = products.filter(
    (product) => product.stock === 0
  ).length;

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image: product.image,
      status: product.status,
      sizes: product.sizes,
      color: product.color,
      description: product.description || "",
    });

    setFormError("");
    setModalOpen(true);
  };

  // ADD / UPDATE PRODUCT
  const handleSave = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setFormError("Please enter product name.");
      return;
    }

    if (!form.category) {
      setFormError("Please select product category.");
      return;
    }

    if (form.price <= 0 || !Number.isFinite(form.price)) {
      setFormError("Please enter a valid product price.");
      return;
    }

    if (!Number.isInteger(form.stock) || form.stock < 0) {
      setFormError("Stock must be a valid non-negative whole number.");
      return;
    }

    if (!form.color.trim()) {
      setFormError("Please enter product colour.");
      return;
    }

    if (!form.sizes.trim()) {
      setFormError("Please enter available sizes.");
      return;
    }

    if (!form.image.trim()) {
      setFormError("Please enter a product image URL.");
      return;
    }

    const requestData = {
      name: form.name.trim(),
      description: form.description || "",
      category: form.category,
      price: form.price,
      size: form.sizes.trim(),
      color: form.color.trim(),
      stock: form.stock,
      imageUrl: form.image.trim(),
      active: form.status === "Active",
    };

    try {
      setSaving(true);
      setFormError("");

      if (editingId !== null) {
        await apiRequest(`${API_URL}/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(requestData),
        });
      } else {
        await apiRequest(API_URL, {
          method: "POST",
          body: JSON.stringify(requestData),
        });
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchProducts();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
  const deleteProduct = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setPageError("");

      await apiRequest(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      setProducts((current) =>
        current.filter((product) => product.id !== id)
      );
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : "Unable to delete product."
      );
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
  };

  return (
    <main className="products-admin">

      {/* SIDEBAR */}
      <aside
        className={`products-sidebar ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <Link href="/" className="products-brand">
          VELORA<span>.</span>
          <small>ADMIN PANEL</small>
        </Link>

        <div className="products-admin-profile">
          <div className="products-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>Store Manager</span>
          </div>
          <MoreHorizontal size={18} />
        </div>

        <p className="products-nav-heading">MAIN MENU</p>

        <nav className="products-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`products-nav-link ${
                  item.label === "Products" ? "active" : ""
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="products-sidebar-bottom">
          <Link href="/" className="products-store-link">
            <Eye size={17} />
            View Store
          </Link>
          <p>VELORA © 2026</p>
        </div>
      </aside>

      {/* MAIN */}
      <section className="products-main">

        {/* TOPBAR */}
        <header className="products-topbar">
          <div className="products-topbar-left">
            <button
              type="button"
              className="products-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span>ADMINISTRATION / CATALOGUE</span>
              <h1>Products</h1>
            </div>
          </div>

          <div className="products-topbar-right">
            <button
              type="button"
              className="products-bell"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="products-topbar-user">
              <div className="products-avatar">A</div>
              <div>
                <strong>Admin</strong>
                <span>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="products-content">

          {/* PAGE INTRO */}
          <section className="products-page-heading">
            <div>
              <span className="products-eyebrow">
                STORE CATALOGUE
              </span>
              <h2>Product Management</h2>
              <p>
                Create, manage and organize your VELORA collection.
              </p>
            </div>

            <button
              type="button"
              className="products-add-button"
              onClick={openAddModal}
            >
              <Plus size={17} />
              Add Product
            </button>
          </section>

          {/* ERROR */}
          {pageError && (
            <div className="products-form-error">
              {pageError}
              <button
                type="button"
                onClick={fetchProducts}
                style={{ marginLeft: 12 }}
              >
                Retry
              </button>
            </div>
          )}

          {/* STATS */}
          <section className="products-stats">
            <article>
              <span>Total Products</span>
              <strong>{products.length}</strong>
              <small>Products in catalogue</small>
            </article>

            <article>
              <span>Active Products</span>
              <strong>{activeCount}</strong>
              <small>Currently published</small>
            </article>

            <article>
              <span>Low Stock</span>
              <strong>{lowStockCount}</strong>
              <small>10 or fewer units</small>
            </article>

            <article>
              <span>Out of Stock</span>
              <strong>{outOfStockCount}</strong>
              <small>Needs restocking</small>
            </article>
          </section>

          {/* PRODUCT TABLE */}
          <section className="products-table-panel">

            <div className="products-table-heading">
              <div>
                <span className="products-eyebrow">
                  PRODUCT DIRECTORY
                </span>
                <h3>All Products</h3>
              </div>

              <span className="products-total-label">
                {filteredProducts.length} products found
              </span>
            </div>

            {/* FILTERS */}
            <div className="products-filters">
              <div className="products-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search product or category..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="products-filter-select">
                <Filter size={16} />
                <select
                  value={categoryFilter}
                  onChange={(event) =>
                    setCategoryFilter(event.target.value)
                  }
                  aria-label="Filter by category"
                >
                  <option value="All">All Categories</option>
                  {categories.map((category) => (
                    <option
                      key={category.value}
                      value={category.value}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <select
                className="products-status-filter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
              </select>

              <button
                type="button"
                className="products-reset"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>

            {/* TABLE */}
            <div className="products-table-scroll">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>STOCK</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {!loading &&
                    filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="products-product-cell">
                            <img
                              src={
                                product.image ||
                                "https://placehold.co/100x120?text=VELORA"
                              }
                              alt={product.name}
                            />
                            <div>
                              <strong>{product.name}</strong>
                              <span>
                                {product.color} · {product.sizes}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>{getCategoryLabel(product.category)}</td>

                        <td className="products-price">
                          ₹{product.price.toLocaleString("en-IN")}
                        </td>

                        <td>
                          <span
                            className={`products-stock ${
                              product.stock === 0
                                ? "out"
                                : product.stock <= 10
                                  ? "low"
                                  : "healthy"
                            }`}
                          >
                            {product.stock} units
                          </span>
                        </td>

                        <td>
                          <span
                            className={`products-status ${
                              product.status.toLowerCase()
                            }`}
                          >
                            {product.status}
                          </span>
                        </td>

                        <td>
                          <div className="products-actions">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label={`Edit ${product.name}`}
                              title="Edit product"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteProduct(product.id)}
                              aria-label={`Delete ${product.name}`}
                              title="Delete product"
                              className="delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>

              {loading && (
                <div className="products-empty">
                  <Package size={35} />
                  <h3>Loading products...</h3>
                </div>
              )}

              {!loading && filteredProducts.length === 0 && (
                <div className="products-empty">
                  <Package size={35} />
                  <h3>No products found</h3>
                  <p>
                    Try another search or reset your filters.
                  </p>
                  <button type="button" onClick={resetFilters}>
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </section>

          <footer className="products-footer">
            <span>© 2026 VELORA. Developed under SK Solution.</span>
            <span>PRODUCT MANAGEMENT</span>
          </footer>
        </div>
      </section>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div
          className="products-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <section
            className="products-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="products-modal-heading">
              <div>
                <span className="products-eyebrow">
                  PRODUCT CATALOGUE
                </span>
                <h2 id="product-modal-title">
                  {editingId !== null ? "Edit Product" : "Add New Product"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="products-form-grid">

                <label className="products-form-full">
                  Product Name *
                  <input
                    type="text"
                    placeholder="Enter product name"
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                  />
                </label>

                <label>
                  Category *
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                  >
                    {categories.map((category) => (
                      <option
                        key={category.value}
                        value={category.value}
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Price (₹) *
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="2499"
                    value={form.price || ""}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        price: Number(event.target.value),
                      })
                    }
                  />
                </label>

                <label>
                  Stock Quantity *
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="50"
                    value={form.stock}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        stock: Number(event.target.value),
                      })
                    }
                  />
                </label>

                <label>
                  Colour *
                  <input
                    type="text"
                    placeholder="Black"
                    value={form.color}
                    onChange={(event) =>
                      setForm({ ...form, color: event.target.value })
                    }
                  />
                </label>

                <label className="products-form-full">
                  Available Sizes *
                  <input
                    type="text"
                    placeholder="S, M, L, XL"
                    value={form.sizes}
                    onChange={(event) =>
                      setForm({ ...form, sizes: event.target.value })
                    }
                  />
                </label>

                <label className="products-form-full">
                  Product Description
                  <textarea
                    placeholder="Enter product description"
                    value={form.description}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        description: event.target.value,
                      })
                    }
                  />
                </label>

                <label className="products-form-full">
                  Product Image URL *
                  <div className="products-image-input">
                    <ImagePlus size={18} />
                    <input
                      type="url"
                      placeholder="https://example.com/product-image.jpg"
                      value={form.image}
                      onChange={(event) =>
                        setForm({ ...form, image: event.target.value })
                      }
                    />
                  </div>
                </label>

                {form.image.trim() && (
                  <div className="products-image-preview products-form-full">
                    <span>Image Preview</span>
                    <img src={form.image} alt="Product preview" />
                  </div>
                )}

                <label className="products-form-full">
                  Product Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as Product["status"],
                      })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                </label>
              </div>

              {formError && (
                <p className="products-form-error">{formError}</p>
              )}

              <div className="products-modal-actions">
                <button
                  type="button"
                  className="products-cancel-button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="products-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
