import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Pencil, ImageOff } from "lucide-react";
import toast from "react-hot-toast";
import api, { resolveImage } from "../../api/axios";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get("/products", { params: { limit: 50 } }).then((res) => setProducts(res.data.products)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This can't be undone.")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete product");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="tick-label text-rust mb-2">Inventory</p>
          <h1 className="font-display text-3xl">Products</h1>
        </div>
        <Link
          to="/admin/products/new"
          className="flex items-center gap-2 bg-ink text-paper px-4 py-2.5 rounded-full text-sm font-medium hover:bg-rust transition-colors"
        >
          <Plus size={16} /> New product
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted">Loading products…</div>
      ) : (
        <div className="border border-line rounded-xl overflow-hidden bg-white/60">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left tick-label text-muted">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const img = resolveImage(p.images?.[0]);
                return (
                  <tr key={p._id} className="border-b border-line/60 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-paper-dim overflow-hidden shrink-0">
                          {img ? (
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted">
                              <ImageOff size={14} />
                            </div>
                          )}
                        </div>
                        <span className="font-medium line-clamp-1">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink/60">{p.category?.name}</td>
                    <td className="px-4 py-3 font-mono">${p.price.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={p.stock === 0 ? "text-rust font-mono" : "font-mono text-ink/70"}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link to={`/admin/products/${p._id}/edit`} className="text-muted hover:text-rust" aria-label="Edit">
                          <Pencil size={15} />
                        </Link>
                        <button onClick={() => handleDelete(p._id)} className="text-muted hover:text-rust" aria-label="Delete">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">No products yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
