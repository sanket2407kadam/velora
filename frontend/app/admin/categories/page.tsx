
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
  MoreHorizontal,
  Filter,
} from "lucide-react";

import "./globals.css";

const API_URL = "http://localhost:8080";

type Category = {
  id: number;
  name: string;
  description: string;
  image: string;
  productCount: number;
  status: "Active" | "Inactive";
};

type CategoryForm = Omit<Category, "id" | "productCount">;

type CategoryApiResponse = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  active: boolean;
  createdAt?: string;
};

type ProductApiResponse = {
  id: number;
  category: string;
};

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  image: "",
  status: "Active",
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

// Frontend category names to existing Java enum values
const categoryToEnum = (name: string) => {
  const normalized = name.trim().toUpperCase().replace(/[\s-]+/g, "_");

  if (normalized === "T_SHIRTS") return "T_SHIRTS";

  return normalized;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("veloraToken");
  };

  const getHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("veloraToken");
    localStorage.removeItem("veloraUser");
    window.location.href = "/login";
  };

  // LOAD CATEGORIES AND PRODUCTS
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setPageError("");

      const token = getToken();

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const [categoryResponse, productResponse] = await Promise.all([
        fetch(`${API_URL}/api/admin/categories`, {
          headers: getHeaders(),
        }),
        fetch(`${API_URL}/api/products`),
      ]);

      if (categoryResponse.status === 401 || categoryResponse.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!categoryResponse.ok) {
        throw new Error("Unable to load categories.");
      }

      if (!productResponse.ok) {
        throw new Error("Unable to load products for category counts.");
      }

      const categoryData: CategoryApiResponse[] =
        await categoryResponse.json();

      const productData: ProductApiResponse[] =
        await productResponse.json();

      const mappedCategories: Category[] = categoryData.map((category) => {
        const enumName = categoryToEnum(category.name);

        const productCount = productData.filter(
          (product) => product.category === enumName
        ).length;

        return {
          id: category.id,
          name: category.name,
          description: category.description || "",
          image: category.imageUrl || "",
          productCount,
          status: category.active ? "Active" : "Inactive",
        };
      });

      setCategories(mappedCategories);
    } catch (error) {
      console.error("Category loading error:", error);
      setPageError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // SEARCH AND FILTER
  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch =
        category.name.toLowerCase().includes(search.toLowerCase()) ||
        category.description.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || category.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  const activeCount = categories.filter(
    (category) => category.status === "Active"
  ).length;

  const inactiveCount = categories.filter(
    (category) => category.status === "Inactive"
  ).length;

  const totalProducts = categories.reduce(
    (total, category) => total + category.productCount,
    0
  );

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (category: Category) => {
    setEditingId(category.id);

    setForm({
      name: category.name,
      description: category.description,
      image: category.image,
      status: category.status,
    });

    setFormError("");
    setModalOpen(true);
  };

  // ADD / UPDATE CATEGORY
  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setFormError("Please enter a category name.");
      return;
    }

    if (!form.description.trim()) {
      setFormError("Please enter a category description.");
      return;
    }

    if (!form.image.trim()) {
      setFormError("Please enter a category image URL.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === form.name.trim().toLowerCase() &&
        category.id !== editingId
    );

    if (duplicate) {
      setFormError("This category name already exists.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        imageUrl: form.image.trim(),
        active: form.status === "Active",
      };

      const url =
        editingId !== null
          ? `${API_URL}/api/admin/categories/${editingId}`
          : `${API_URL}/api/admin/categories`;

      const response = await fetch(url, {
        method: editingId !== null ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Unable to save category.");
      }

      await fetchCategories();

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (error) {
      console.error("Category save error:", error);
      setFormError(
        error instanceof Error ? error.message : "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE CATEGORY
  const deleteCategory = async (id: number) => {
    const category = categories.find((item) => item.id === id);

    if (!category) return;

    if (category.productCount > 0) {
      window.alert(
        "This category contains products. Move or remove those products before deleting this category."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/api/admin/categories/${id}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to delete category.");
      }

      setCategories((current) =>
        current.filter((item) => item.id !== id)
      );
    } catch (error) {
      console.error("Category delete error:", error);
      window.alert(
        error instanceof Error ? error.message : "Unable to delete category."
      );
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  return (
    <main className="categories-admin">

      {/* SIDEBAR */}
      <aside
        className={`categories-sidebar ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <Link href="/" className="categories-brand">
          VELORA<span>.</span>
          <small>ADMIN PANEL</small>
        </Link>

        <div className="categories-admin-profile">
          <div className="categories-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>Store Manager</span>
          </div>
          <MoreHorizontal size={18} />
        </div>

        <p className="categories-nav-heading">MAIN MENU</p>

        <nav className="categories-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`categories-nav-link ${
                  item.label === "Categories" ? "active" : ""
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="categories-sidebar-bottom">
          <Link href="/" className="categories-store-link">
            <Eye size={17} />
            View Store
          </Link>
          <p>VELORA © 2026</p>
        </div>
      </aside>

      {/* MAIN */}
      <section className="categories-main">

        {/* TOPBAR */}
        <header className="categories-topbar">
          <div className="categories-topbar-left">
            <button
              type="button"
              className="categories-mobile-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span>ADMINISTRATION / CATALOGUE</span>
              <h1>Categories</h1>
            </div>
          </div>

          <div className="categories-topbar-right">
            <button
              type="button"
              className="categories-bell"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="categories-topbar-user">
              <div className="categories-avatar">A</div>
              <div>
                <strong>Admin</strong>
                <span>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="categories-content">

          {/* PAGE HEADING */}
          <section className="categories-page-heading">
            <div>
              <span className="categories-eyebrow">
                STORE ORGANIZATION
              </span>
              <h2>Category Management</h2>
              <p>
                Organize your collections and manage product categories.
              </p>
            </div>

            <button
              type="button"
              className="categories-add-button"
              onClick={openAddModal}
            >
              <Plus size={17} />
              Add Category
            </button>
          </section>

          {/* STATS */}
          <section className="categories-stats">
            <article>
              <span>Total Categories</span>
              <strong>{categories.length}</strong>
              <small>All store categories</small>
            </article>

            <article>
              <span>Active Categories</span>
              <strong>{activeCount}</strong>
              <small>Visible in store</small>
            </article>

            <article>
              <span>Inactive Categories</span>
              <strong>{inactiveCount}</strong>
              <small>Currently hidden</small>
            </article>

            <article>
              <span>Assigned Products</span>
              <strong>{totalProducts}</strong>
              <small>Across all categories</small>
            </article>
          </section>

          {/* CATEGORY DIRECTORY */}
          <section className="categories-directory">

            <div className="categories-directory-heading">
              <div>
                <span className="categories-eyebrow">
                  CATEGORY DIRECTORY
                </span>
                <h3>All Categories</h3>
              </div>

              <span>{filteredCategories.length} categories found</span>
            </div>

            {/* FILTERS */}
            <div className="categories-filters">
              <div className="categories-search">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search category..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="categories-filter-select">
                <Filter size={16} />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <button
                type="button"
                className="categories-reset"
                onClick={resetFilters}
              >
                Reset Filters
              </button>
            </div>

            {/* LOADING / ERROR / CATEGORY CARDS */}
            {loading ? (
              <div className="categories-empty">
                <p>Loading categories...</p>
              </div>
            ) : pageError ? (
              <div className="categories-empty">
                <Tags size={36} />
                <h3>Unable to load categories</h3>
                <p>{pageError}</p>
                <button type="button" onClick={fetchCategories}>
                  Try Again
                </button>
              </div>
            ) : filteredCategories.length > 0 ? (
              <div className="categories-grid">
                {filteredCategories.map((category) => (
                  <article className="category-card" key={category.id}>
                    <div className="category-card-image">
                      <img
                        src={
                          category.image ||
                          "https://placehold.co/600x400?text=VELORA"
                        }
                        alt={category.name}
                      />

                      <span
                        className={`category-card-status ${
                          category.status.toLowerCase()
                        }`}
                      >
                        {category.status}
                      </span>
                    </div>

                    <div className="category-card-content">
                      <div className="category-card-title">
                        <h3>{category.name}</h3>
                        <span>
                          {category.productCount} Products
                        </span>
                      </div>

                      <p>{category.description}</p>

                      <div className="category-card-actions">
                        <button
                          type="button"
                          onClick={() => openEditModal(category)}
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="category-delete-button"
                          onClick={() => deleteCategory(category.id)}
                          aria-label={`Delete ${category.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="categories-empty">
                <Tags size={36} />
                <h3>No categories found</h3>
                <p>Try a different search or clear your filters.</p>
                <button type="button" onClick={resetFilters}>
                  Clear Filters
                </button>
              </div>
            )}
          </section>

          <footer className="categories-footer">
            <span>© 2026 VELORA. Developed under SK Solution.</span>
            <span>CATEGORY MANAGEMENT</span>
          </footer>
        </div>
      </section>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div
          className="categories-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <section
            className="categories-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >
            <div className="categories-modal-heading">
              <div>
                <span className="categories-eyebrow">
                  STORE ORGANIZATION
                </span>
                <h2 id="category-modal-title">
                  {editingId !== null ? "Edit Category" : "Add New Category"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="categories-form-grid">

                <label className="categories-form-full">
                  Category Name *
                  <input
                    type="text"
                    placeholder="Example: Shirts"
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                  />
                </label>

                <label className="categories-form-full">
                  Description *
                  <textarea
                    rows={3}
                    placeholder="Describe this category..."
                    value={form.description}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        description: event.target.value,
                      })
                    }
                  />
                </label>

                <label className="categories-form-full">
                  Category Image URL *
                  <div className="categories-image-input">
                    <ImagePlus size={18} />
                    <input
                      type="url"
                      placeholder="https://example.com/category-image.jpg"
                      value={form.image}
                      onChange={(event) =>
                        setForm({ ...form, image: event.target.value })
                      }
                    />
                  </div>
                </label>

                {form.image.trim() && (
                  <div className="categories-image-preview categories-form-full">
                    <span>Image Preview</span>
                    <img src={form.image} alt="Category preview" />
                  </div>
                )}

                <label className="categories-form-full">
                  Category Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as Category["status"],
                      })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>
              </div>

              {formError && (
                <p className="categories-form-error">{formError}</p>
              )}

              <div className="categories-modal-actions">
                <button
                  type="button"
                  className="categories-cancel-button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="categories-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Create Category"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
