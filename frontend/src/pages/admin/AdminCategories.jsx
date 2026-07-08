import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const emptyForm = { name: "", description: "" };

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.get("/categories").then((res) => setCategories(res.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openNew = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description || "" });
    setEditingId(cat._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        toast.success("Category updated");
      } else {
        await api.post("/categories", form);
        toast.success("Category created");
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category? This can't be undone.")) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success("Category deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete category");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="tick-label text-rust mb-2">Product sections</p>
          <h1 className="font-display text-3xl">Categories</h1>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 bg-ink text-paper px-4 py-2.5 rounded-full text-sm font-medium hover:bg-rust transition-colors"
        >
          <Plus size={16} /> New category
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="border border-line rounded-xl p-6 bg-white/60 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="tick-label text-muted">{editingId ? "Edit category" : "New category"}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-muted hover:text-rust">
              <X size={18} />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-ink/60 block mb-1">Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-ink/60 block mb-1">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-ink text-paper px-6 py-2.5 rounded-full text-sm font-medium hover:bg-rust transition-colors disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save category"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center py-16 text-muted">Loading categories…</div>
      ) : (
        <div className="border border-line rounded-xl overflow-hidden bg-white/60">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left tick-label text-muted">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-3 font-medium">{cat.name}</td>
                  <td className="px-4 py-3 text-ink/60">{cat.description || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => openEdit(cat)} className="text-muted hover:text-rust" aria-label="Edit">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(cat._id)} className="text-muted hover:text-rust" aria-label="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-muted">No categories yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
