import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UploadCloud, X, ImageOff } from "lucide-react";
import toast from "react-hot-toast";
import api, { resolveImage } from "../../api/axios";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  discountPrice: "",
  category: "",
  stock: "",
  featured: false,
};

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name,
          description: p.description,
          price: p.price,
          discountPrice: p.discountPrice || "",
          category: p.category?._id || "",
          stock: p.stock,
          featured: p.featured,
        });
        setExistingImages(p.images || []);
      })
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setNewFiles((prev) => [...prev, ...files].slice(0, 5));
  };

  const removeNewFile = (index) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (path) => {
    setExistingImages((prev) => prev.filter((p) => p !== path));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("discountPrice", form.discountPrice || "");
      fd.append("category", form.category);
      fd.append("stock", form.stock);
      fd.append("featured", form.featured);
      if (isEdit) fd.append("keepImages", JSON.stringify(existingImages));
      newFiles.forEach((f) => fd.append("images", f));

      if (isEdit) {
        await api.put(`/products/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Product updated");
      } else {
        await api.post("/products", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Product created");
      }
      navigate("/admin/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white";

  if (loading) return <div className="text-center py-16 text-muted">Loading product…</div>;

  return (
    <div>
      <p className="tick-label text-rust mb-2">{isEdit ? "Edit item" : "New item"}</p>
      <h1 className="font-display text-3xl mb-8">{isEdit ? "Edit product" : "Add a product"}</h1>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        <div className="border border-line rounded-xl p-6 bg-white/60 space-y-4">
          <div>
            <label className="text-xs text-ink/60 block mb-1">Product name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="text-xs text-ink/60 block mb-1">Description</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-ink/60 block mb-1">Price ($)</label>
              <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-ink/60 block mb-1">Discount price ($, optional)</label>
              <input type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-ink/60 block mb-1">Category</label>
              <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-ink/60 block mb-1">Stock quantity</label>
              <input required type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="accent-rust"
            />
            Feature this product on the homepage
          </label>
        </div>

        <div className="border border-line rounded-xl p-6 bg-white/60">
          <label className="tick-label text-muted block mb-3">Product images (up to 5)</label>

          {existingImages.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-4">
              {existingImages.map((img) => (
                <div key={img} className="relative w-20 h-20 rounded-lg overflow-hidden border border-line">
                  <img src={resolveImage(img)} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(img)}
                    className="absolute top-0.5 right-0.5 bg-ink/70 text-paper rounded-full p-0.5"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {newFiles.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-4">
              {newFiles.map((file, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-line">
                  <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewFile(i)}
                    className="absolute top-0.5 right-0.5 bg-ink/70 text-paper rounded-full p-0.5"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {existingImages.length === 0 && newFiles.length === 0 && (
            <div className="flex items-center gap-2 text-sm text-muted mb-4">
              <ImageOff size={16} /> No images added yet
            </div>
          )}

          <label className="inline-flex items-center gap-2 border border-dashed border-line rounded-lg px-4 py-2.5 text-sm text-ink/70 cursor-pointer hover:border-rust hover:text-rust transition-colors">
            <UploadCloud size={16} />
            Upload images
            <input type="file" accept="image/*" multiple hidden onChange={handleFileChange} />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-ink text-paper px-8 py-3 rounded-full font-medium hover:bg-rust transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
        </button>
      </form>
    </div>
  );
};

export default ProductForm;
