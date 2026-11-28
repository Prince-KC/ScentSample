import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const STATUS_OPTIONS = ["Processing", "Dispatched", "Delivered"];

export default function AdminDashboard({ onLogout }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  // Data
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Order filter
  const [statusFilter, setStatusFilter] = useState("All");

  // Product form state
  const EMPTY_FORM = {
    name: "", brand: "", category: "Designer", scentFamily: "Woody Spicy",
    description: "", price: "", image: "", hoverImage: "", badge: "Bestseller",
    inStock: true,
    price2ml: "", price5ml: "", price10ml: "",
  };
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null = add mode
  const [productForm, setProductForm] = useState(EMPTY_FORM);
  const [productFormError, setProductFormError] = useState("");
  const [productFormLoading, setProductFormLoading] = useState(false);

  // Toast
  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // ── Fetch ──────────────────────────────────────────────────
  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await axios.get(`${API}/order`);
      if (res.data.success) setOrders(res.data.result);
    } catch { /* ignore */ } finally { setLoadingOrders(false); }
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await axios.get(`${API}/product`);
      if (res.data.success) setProducts(res.data.result);
    } catch { /* ignore */ } finally { setLoadingProducts(false); }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await axios.get(`${API}/user`);
      if (res.data.success) setUsers(res.data.result);
    } catch { /* ignore */ } finally { setLoadingUsers(false); }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
    fetchUsers();
  }, []);

  // ── Actions ───────────────────────────────────────────────
  const updateOrderStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/order/${id}`, { orderStatus: status });
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, orderStatus: status } : o)));
      showToast(`Order status → ${status}`);
    } catch { showToast("Failed to update status"); }
  };

  const deleteOrder = async (id) => {
    if (!confirm("Delete this order permanently?")) return;
    try {
      await axios.delete(`${API}/order/${id}`);
      setOrders((prev) => prev.filter((o) => o._id !== id));
      showToast("Order deleted");
    } catch { showToast("Failed to delete order"); }
  };

  const deleteUser = async (id) => {
    if (!confirm("Delete this user permanently?")) return;
    try {
      await axios.delete(`${API}/user/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      showToast("User deleted");
    } catch { showToast("Failed to delete user"); }
  };

  const deleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API}/product/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      showToast("Product deleted");
    } catch { showToast("Failed to delete product"); }
  };

  const openAddForm = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_FORM);
    setProductFormError("");
    setShowProductForm(true);
  };

  const openEditForm = (p) => {
    setEditingProduct(p);
    const p2 = p.samplePrices?.twoMl ?? (p.price ? Math.round(p.price * 0.45) : "");
    const p5 = p.samplePrices?.fiveMl ?? (p.price || "");
    const p10 = p.samplePrices?.tenMl ?? (p.price ? Math.round(p.price * 1.85) : "");
    setProductForm({
      name: p.name || "", brand: p.brand || "",
      category: p.category || "Designer", scentFamily: p.scentFamily || "Woody Spicy",
      description: p.description || "", price: p.price || "",
      image: p.image || "", hoverImage: p.hoverImage || "", badge: p.badge || "Bestseller",
      inStock: p.inStock !== false,
      price2ml: p2,
      price5ml: p5,
      price10ml: p10,
    });
    setProductFormError("");
    setShowProductForm(true);
  };

  const handleProductFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductForm((prev) => {
      const updated = { ...prev, [name]: type === "checkbox" ? checked : value };
      // Auto-suggest sample prices if base price is entered and sample prices were unset
      if (name === "price" && value) {
        const num = Number(value);
        if (!isNaN(num) && num > 0) {
          if (!prev.price2ml) updated.price2ml = Math.round(num * 0.45);
          if (!prev.price5ml) updated.price5ml = num;
          if (!prev.price10ml) updated.price10ml = Math.round(num * 1.85);
        }
      } else if (name === "price5ml" && value && !prev.price) {
        updated.price = value;
      }
      return updated;
    });
  };

  const handleProductFormSubmit = async (e) => {
    e.preventDefault();
    setProductFormError("");
    setProductFormLoading(true);
    try {
      const basePrice = Number(productForm.price) || Number(productForm.price5ml) || 0;
      const p2 = productForm.price2ml !== "" ? Number(productForm.price2ml) : Math.round(basePrice * 0.45);
      const p5 = productForm.price5ml !== "" ? Number(productForm.price5ml) : basePrice;
      const p10 = productForm.price10ml !== "" ? Number(productForm.price10ml) : Math.round(basePrice * 1.85);

      const payload = {
        name: productForm.name,
        brand: productForm.brand,
        category: productForm.category,
        scentFamily: productForm.scentFamily,
        description: productForm.description,
        badge: productForm.badge,
        image: productForm.image,
        hoverImage: productForm.hoverImage,
        inStock: productForm.inStock,
        price: basePrice,
        samplePrices: {
          twoMl: p2,
          fiveMl: p5,
          tenMl: p10,
        },
      };

      if (editingProduct) {
        const res = await axios.patch(`${API}/product/${editingProduct._id}`, payload);
        if (res.data.success) {
          setProducts((prev) => prev.map((p) => p._id === editingProduct._id ? res.data.result : p));
          showToast("Product updated!");
        }
      } else {
        const res = await axios.post(`${API}/product`, payload);
        if (res.data.success) {
          setProducts((prev) => [res.data.result, ...prev]);
          showToast("Product added!");
        }
      }
      setShowProductForm(false);
    } catch (err) {
      setProductFormError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setProductFormLoading(false);
    }
  };

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate("/");
  };

  // ── Stats ─────────────────────────────────────────────────
  const totalRevenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
  const processing = orders.filter((o) => o.orderStatus === "Processing").length;
  const dispatched = orders.filter((o) => o.orderStatus === "Dispatched").length;
  const delivered = orders.filter((o) => o.orderStatus === "Delivered").length;

  const filteredOrders =
    statusFilter === "All" ? orders : orders.filter((o) => o.orderStatus === statusFilter);

  // ── Nav items ─────────────────────────────────────────────
  const navItems = [
    { id: "overview", icon: "fa-chart-simple", label: "Overview" },
    { id: "orders", icon: "fa-box", label: "Orders" },
    { id: "products", icon: "fa-spray-can-sparkles", label: "Products" },
    { id: "users", icon: "fa-users", label: "Users" },
  ];

  return (
    <div className="admin-page">
      {/* Toast */}
      {toast && <div className="admin-toast">{toast}</div>}

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo" onClick={() => navigate("/")}>
          SCENTSAMPLE<span>.NP</span>
        </div>
        <div className="admin-badge">Admin Panel</div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`admin-nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              <i className={`fa-solid ${item.icon}`}></i>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <button className="admin-nav-item" onClick={() => navigate("/")}>
            <i className="fa-solid fa-store"></i> View Store
          </button>
          <button className="admin-nav-item logout" onClick={handleLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">

        {/* ── OVERVIEW ───────────────────────────────────── */}
        {activeTab === "overview" && (
          <section className="admin-section">
            <h1 className="admin-title">Overview</h1>
            <div className="stats-grid">
              <StatCard icon="fa-box" label="Total Orders" value={orders.length} />
              <StatCard icon="fa-money-bill-wave" label="Total Revenue" value={`Rs. ${totalRevenue.toLocaleString()}`} accent />
              <StatCard icon="fa-spray-can-sparkles" label="Products" value={products.length} />
              <StatCard icon="fa-users" label="Customers" value={users.filter((u) => u.role !== "admin").length} />
            </div>

            <div className="stats-grid" style={{ marginTop: 16 }}>
              <StatCard icon="fa-clock" label="Processing" value={processing} color="#6fa3ef" />
              <StatCard icon="fa-truck" label="Dispatched" value={dispatched} color="#c8a96e" />
              <StatCard icon="fa-check-circle" label="Delivered" value={delivered} color="#6fe090" />
            </div>

            {/* Recent orders preview */}
            <div style={{ marginTop: 40 }}>
              <div className="admin-section-subheader">
                <h2>Recent Orders</h2>
                <button className="admin-link-btn" onClick={() => setActiveTab("orders")}>View all →</button>
              </div>
              <OrderTable
                orders={orders.slice(0, 5)}
                onStatusChange={updateOrderStatus}
                onDelete={deleteOrder}
                compact
              />
            </div>
          </section>
        )}

        {/* ── ORDERS ─────────────────────────────────────── */}
        {activeTab === "orders" && (
          <section className="admin-section">
            <div className="admin-section-header-row">
              <h1 className="admin-title">Orders <span className="admin-count">{orders.length}</span></h1>
              <div className="filter-pills">
                {["All", ...STATUS_OPTIONS].map((s) => (
                  <button
                    key={s}
                    className={`filter-pill ${statusFilter === s ? "active" : ""}`}
                    onClick={() => setStatusFilter(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {loadingOrders ? (
              <Loader />
            ) : (
              <OrderTable
                orders={filteredOrders}
                onStatusChange={updateOrderStatus}
                onDelete={deleteOrder}
              />
            )}
          </section>
        )}

        {/* ── PRODUCTS ───────────────────────────────────── */}
        {activeTab === "products" && (
          <section className="admin-section">
            <div className="admin-section-header-row">
              <h1 className="admin-title">Products <span className="admin-count">{products.length}</span></h1>
              <button className="admin-btn-primary" onClick={openAddForm}>
                <i className="fa-solid fa-plus"></i> Add Product
              </button>
            </div>
            {loadingProducts ? <Loader /> : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Brand</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <div className="product-cell">
                            {p.image && (
                              <img
                                src={p.image.startsWith("http") ? p.image : `${window.location.origin}${p.image}`}
                                alt={p.name}
                                className="product-thumb"
                                onError={(e) => { e.target.style.display = "none"; }}
                              />
                            )}
                            <span>{p.name}</span>
                          </div>
                        </td>
                        <td>{p.brand}</td>
                        <td><span className="category-pill">{p.category}</span></td>
                        <td>
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <span style={{ fontWeight: 700, color: "#fff" }}>Rs. {p.price}</span>
                            <div style={{ display: "flex", gap: "6px", fontSize: "11px", color: "#888", flexWrap: "wrap" }}>
                              <span>2ml: <strong style={{ color: "#c8a96e" }}>Rs. {p.samplePrices?.twoMl ?? Math.round(p.price * 0.45)}</strong></span>
                              <span>•</span>
                              <span>5ml: <strong style={{ color: "#c8a96e" }}>Rs. {p.samplePrices?.fiveMl ?? p.price}</strong></span>
                              <span>•</span>
                              <span>10ml: <strong style={{ color: "#c8a96e" }}>Rs. {p.samplePrices?.tenMl ?? Math.round(p.price * 1.85)}</strong></span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button className="table-action-btn edit" title="Edit Product" onClick={() => openEditForm(p)}>
                              <i className="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button className="table-action-btn danger" title="Delete Product" onClick={() => deleteProduct(p._id)}>
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ── USERS ──────────────────────────────────────── */}
        {activeTab === "users" && (
          <section className="admin-section">
            <div className="admin-section-header-row">
              <h1 className="admin-title">Users <span className="admin-count">{users.length}</span></h1>
            </div>
            {loadingUsers ? <Loader /> : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="user-avatar-sm">{u.name?.charAt(0).toUpperCase()}</div>
                            {u.name}
                          </div>
                        </td>
                        <td style={{ color: "#888" }}>{u.email}</td>
                        <td>
                          <span className={`role-badge ${u.role}`}>{u.role}</span>
                        </td>
                        <td>
                          {u.role !== "admin" && (
                            <button className="table-action-btn danger" onClick={() => deleteUser(u._id)}>
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Product Form Modal (Add / Edit) */}
      {showProductForm && (
        <div className="admin-modal-overlay" onClick={() => setShowProductForm(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingProduct ? "Edit Perfume Decant" : "Add New Perfume Decant"}</h2>
              <button className="admin-modal-close" onClick={() => setShowProductForm(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form className="admin-modal-form" onSubmit={handleProductFormSubmit}>
              {productFormError && <div className="admin-form-error">{productFormError}</div>}

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Perfume Name *</label>
                  <input
                    name="name"
                    required
                    placeholder="e.g. Aventus, Sauvage Elixir"
                    value={productForm.name}
                    onChange={handleProductFormChange}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Brand / House *</label>
                  <input
                    name="brand"
                    required
                    placeholder="e.g. Creed, Dior, Lattafa"
                    value={productForm.brand}
                    onChange={handleProductFormChange}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={productForm.category}
                    onChange={handleProductFormChange}
                  >
                    <option value="Middle Eastern">Middle Eastern</option>
                    <option value="Designer">Designer</option>
                    <option value="Niche">Niche</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label>Scent Family</label>
                  <input
                    name="scentFamily"
                    placeholder="e.g. Woody Spicy, Fresh Citrus"
                    value={productForm.scentFamily}
                    onChange={handleProductFormChange}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Base / Standard Price (NPR) *</label>
                  <input
                    name="price"
                    type="number"
                    required
                    placeholder="e.g. 950"
                    value={productForm.price}
                    onChange={handleProductFormChange}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Badge / Tag</label>
                  <input
                    name="badge"
                    placeholder="e.g. Bestseller, Trending, Rare"
                    value={productForm.badge}
                    onChange={handleProductFormChange}
                  />
                </div>
              </div>

              {/* Decant Sample Pricing Section */}
              <div className="admin-form-section-header">
                <div className="admin-form-section-title">
                  <i className="fa-solid fa-flask" style={{ color: "#c8a96e" }}></i>
                  <span>Decant Sample Pricing (NPR)</span>
                </div>
                <span className="admin-form-section-hint">Custom rate per bottle size (auto-calculated from base price, or customize freely)</span>
              </div>

              <div className="admin-form-row sample-prices-row">
                <div className="admin-form-group">
                  <label>2 ml Decant *</label>
                  <input
                    name="price2ml"
                    type="number"
                    required
                    placeholder="e.g. 450"
                    value={productForm.price2ml}
                    onChange={handleProductFormChange}
                  />
                </div>
                <div className="admin-form-group">
                  <label>5 ml Decant *</label>
                  <input
                    name="price5ml"
                    type="number"
                    required
                    placeholder="e.g. 950"
                    value={productForm.price5ml}
                    onChange={handleProductFormChange}
                  />
                </div>
                <div className="admin-form-group">
                  <label>10 ml Decant *</label>
                  <input
                    name="price10ml"
                    type="number"
                    required
                    placeholder="e.g. 1750"
                    value={productForm.price10ml}
                    onChange={handleProductFormChange}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Primary Image URL *</label>
                  <input
                    name="image"
                    required
                    placeholder="https://... or /images/..."
                    value={productForm.image}
                    onChange={handleProductFormChange}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Hover Image URL (Optional)</label>
                  <input
                    name="hoverImage"
                    placeholder="https://... or /images/... (swaps on hover)"
                    value={productForm.hoverImage}
                    onChange={handleProductFormChange}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Fragrance Description</label>
                <textarea
                  name="description"
                  rows="3"
                  placeholder="Notes, longevity, vibe and projection profile..."
                  value={productForm.description}
                  onChange={handleProductFormChange}
                ></textarea>
              </div>

              <div className="admin-form-row checkbox-row">
                <label className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    name="inStock"
                    checked={productForm.inStock}
                    onChange={handleProductFormChange}
                  />
                  <span>In Stock / Available for Sampling</span>
                </label>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setShowProductForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={productFormLoading}
                >
                  {productFormLoading ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────

function StatCard({ icon, label, value, accent, color }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={color ? { color } : accent ? { color: "#c8a96e" } : {}}>
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <div className="stat-value" style={color ? { color } : accent ? { color: "#c8a96e" } : {}}>
        {value}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function OrderTable({ orders, onStatusChange, onDelete, compact }) {
  if (orders.length === 0) {
    return (
      <div className="admin-empty">
        <i className="fa-solid fa-box-open"></i>
        <p>No orders found.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            {!compact && <th>Items</th>}
            <th>Total</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td className="order-id-cell">#{o._id.slice(-8).toUpperCase()}</td>
              <td>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{o.customerName || o.name || "—"}</div>
                  <div style={{ color: "#555", fontSize: 11 }}>{o.email}</div>
                </div>
              </td>
              {!compact && (
                <td>
                  <div className="items-preview">
                    {o.items?.slice(0, 2).map((item, i) => (
                      <span key={i} className="item-chip">{item.name} · {item.size}</span>
                    ))}
                    {o.items?.length > 2 && (
                      <span className="item-chip">+{o.items.length - 2} more</span>
                    )}
                  </div>
                </td>
              )}
              <td style={{ color: "#c8a96e", fontWeight: 700 }}>
                Rs. {o.totalAmount?.toLocaleString() || "—"}
              </td>
              <td>
                <select
                  className="status-select"
                  value={o.orderStatus}
                  onChange={(e) => onStatusChange(o._id, e.target.value)}
                  data-status={o.orderStatus}
                >
                  {["Processing", "Dispatched", "Delivered"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </td>
              <td style={{ color: "#555", fontSize: 12 }}>
                {new Date(o.createdAt).toLocaleDateString("en-US", {
                  day: "numeric", month: "short", year: "numeric",
                })}
              </td>
              <td>
                <button className="table-action-btn danger" onClick={() => onDelete(o._id)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Loader() {
  return (
    <div className="admin-loading">
      <i className="fa-solid fa-spinner fa-spin"></i>
      <span>Loading…</span>
    </div>
  );
}
