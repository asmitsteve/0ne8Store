import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Users, ShoppingBag, DollarSign, Plus, Pencil, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { formatINR } from "@/lib/currency";

const empty = { name: "", description: "", price: 0, category: "Sneakers", image: "", stock: 0, featured: false };

export default function Admin() {
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const load = async () => {
    const [s, p, o, u] = await Promise.all([
      api.get("/admin/stats"),
      api.get("/products?limit=500"),
      api.get("/admin/orders"),
      api.get("/admin/users"),
    ]);
    setStats(s.data);
    setProducts(p.data);
    setOrders(o.data);
    setUsers(u.data);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(empty); setShowForm(true); };
  const openEdit = (p) => { setEditing(p); setForm({ ...p }); setShowForm(true); };
  const close = () => { setShowForm(false); setEditing(null); setForm(empty); };

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) };
      if (editing) await api.put(`/products/${editing.id}`, payload);
      else await api.post("/products", payload);
      toast.success(editing ? "Updated" : "Created");
      close();
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Save failed");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    toast.success("Deleted");
    load();
  };

  const tabs = ["stats", "products", "orders", "users"];

  return (
    <div data-testid="admin-page" className="px-6 md:px-12 py-10">
      <div className="border-b-2 border-[#0A0A0A] pb-6 mb-6">
        <div className="label-mono text-[#FF3B30]">/ ADMIN CONSOLE</div>
        <h1 className="font-['Anton'] uppercase text-5xl md:text-7xl mt-2">Dashboard</h1>
      </div>

      <div className="flex gap-0 border-2 border-[#0A0A0A] mb-8 w-fit">
        {tabs.map(t => (
          <button
            key={t}
            data-testid={`admin-tab-${t}`}
            onClick={() => setTab(t)}
            className={`px-6 py-3 label-mono transition-colors ${tab === t ? "bg-[#0A0A0A] text-white" : "hover:bg-[#F4F4F0]"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "stats" && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 brutal-border">
          {[
            { label: "Products", value: stats.total_products, Icon: Package },
            { label: "Users", value: stats.total_users, Icon: Users },
            { label: "Orders", value: stats.total_orders, Icon: ShoppingBag },
            { label: "Revenue", value: formatINR(stats.revenue), Icon: DollarSign },
          ].map((s, i, a) => (
            <div key={s.label} className={`p-6 ${i < a.length - 1 ? "md:border-r-2" : ""} border-b-2 md:border-b-0 ${i < 2 ? "border-b-2" : ""} md:border-b-0 border-[#0A0A0A]`}>
              <div className="flex items-center justify-between">
                <div className="label-mono text-[#FF3B30]">{s.label}</div>
                <s.Icon className="w-5 h-5" strokeWidth={2.5} />
              </div>
              <div className="font-['Anton'] text-5xl mt-2">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "products" && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <div className="label-mono">TOTAL: {products.length}</div>
            <button data-testid="admin-add-product" onClick={openNew} className="brutal-btn brutal-btn-accent">
              <Plus className="w-4 h-4" /> ADD PRODUCT
            </button>
          </div>
          <div className="brutal-border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#0A0A0A] text-white label-mono">
                <tr>
                  <th className="text-left p-3">Image</th>
                  <th className="text-left p-3">Name</th>
                  <th className="text-left p-3">Category</th>
                  <th className="text-left p-3">Price</th>
                  <th className="text-left p-3">Stock</th>
                  <th className="text-right p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className="border-t-2 border-[#0A0A0A]">
                    <td className="p-3"><img src={p.image} alt={p.name} className="w-12 h-12 object-cover border-2 border-[#0A0A0A]" /></td>
                    <td className="p-3 font-bold uppercase">{p.name}</td>
                    <td className="p-3">{p.category}</td>
                    <td className="p-3 font-bold">{formatINR(p.price)}</td>
                    <td className="p-3">{p.stock}</td>
                    <td className="p-3 text-right">
                      <button data-testid={`admin-edit-${p.id}`} onClick={() => openEdit(p)} className="p-2 hover:bg-[#0A0A0A] hover:text-white border-2 border-[#0A0A0A] mr-2">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button data-testid={`admin-delete-${p.id}`} onClick={() => remove(p.id)} className="p-2 hover:bg-[#FF3B30] hover:text-white border-2 border-[#0A0A0A]">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="brutal-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#0A0A0A] text-white label-mono">
              <tr>
                <th className="text-left p-3">Order ID</th>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Items</th>
                <th className="text-left p-3">Total</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id} data-testid={`admin-order-${o.id}`} className="border-t-2 border-[#0A0A0A]">
                  <td className="p-3 font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</td>
                  <td className="p-3">{new Date(o.created_at).toLocaleDateString()}</td>
                  <td className="p-3">{o.items.length}</td>
                  <td className="p-3 font-bold">{formatINR(o.total)}</td>
                  <td className="p-3"><span className="bg-[#0A0A0A] text-white uppercase text-xs px-2 py-1">{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="brutal-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#0A0A0A] text-white label-mono">
              <tr>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Role</th>
                <th className="text-left p-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t-2 border-[#0A0A0A]">
                  <td className="p-3 font-bold uppercase">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">
                    <span className={`uppercase text-xs px-2 py-1 border-2 border-[#0A0A0A] ${u.role === "admin" ? "bg-[#FF3B30] text-white" : "bg-white"}`}>{u.role}</span>
                  </td>
                  <td className="p-3">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" data-testid="admin-product-modal">
          <div className="bg-white brutal-border brutal-shadow-lg w-full max-w-2xl">
            <div className="flex justify-between items-center border-b-2 border-[#0A0A0A] p-4">
              <h3 className="font-['Anton'] uppercase text-2xl">{editing ? "Edit Product" : "New Product"}</h3>
              <button data-testid="admin-modal-close" onClick={close} className="p-2 hover:bg-[#0A0A0A] hover:text-white border-2 border-[#0A0A0A]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={save} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <div className="label-mono mb-2">Name</div>
                <input data-testid="form-name" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="brutal-input" />
              </div>
              <div>
                <div className="label-mono mb-2">Description</div>
                <textarea data-testid="form-description" required rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="brutal-input" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="label-mono mb-2">Category</div>
                  <select data-testid="form-category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="brutal-input">
                    {["Sneakers","Jackets","Tops","Bottoms","Accessories"].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <div className="label-mono mb-2">Price (₹)</div>
                  <input data-testid="form-price" required type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="brutal-input" />
                </div>
                <div>
                  <div className="label-mono mb-2">Stock</div>
                  <input data-testid="form-stock" required type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="brutal-input" />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input data-testid="form-featured" type="checkbox" checked={form.featured} onChange={e => setForm({...form, featured: e.target.checked})} className="w-4 h-4 accent-[#FF3B30]" />
                    <span className="label-mono">Featured</span>
                  </label>
                </div>
              </div>
              <div>
                <div className="label-mono mb-2">Image URL</div>
                <input data-testid="form-image" required value={form.image} onChange={e => setForm({...form, image: e.target.value})} className="brutal-input" placeholder="https://images.unsplash.com/..." />
                {form.image && <img src={form.image} alt="preview" className="w-32 h-40 object-cover mt-3 border-2 border-[#0A0A0A]" />}
              </div>
              <div className="flex gap-3 pt-4 border-t-2 border-[#0A0A0A]">
                <button data-testid="form-submit" type="submit" className="brutal-btn brutal-btn-accent flex-1">{editing ? "SAVE CHANGES" : "CREATE PRODUCT"}</button>
                <button type="button" onClick={close} className="brutal-btn">CANCEL</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
