import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Checkout = () => {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    street: user?.address?.street || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    zip: user?.address?.zip || "",
    country: user?.address?.country || "",
    phone: user?.address?.phone || "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [placing, setPlacing] = useState(false);

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const orderItems = items.map(({ product, quantity }) => ({
        product: product._id,
        quantity,
      }));
      const { data } = await api.post("/orders", {
        items: orderItems,
        shippingAddress: form,
        paymentMethod,
      });
      clearCart();
      toast.success("Order placed successfully!");
      navigate(`/orders/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not place order");
    } finally {
      setPlacing(false);
    }
  };

  const inputClass =
    "w-full border border-line rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-rust bg-white";

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <p className="tick-label text-rust mb-2">Almost there</p>
      <h1 className="font-display text-3xl mb-8">Checkout</h1>

      <div className="grid md:grid-cols-3 gap-10">
        <form onSubmit={handleSubmit} className="md:col-span-2 space-y-6">
          <div className="border border-line rounded-xl p-6 bg-white/60">
            <h2 className="tick-label text-muted mb-4">Shipping address</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs text-ink/60 block mb-1">Street address</label>
                <input required value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-ink/60 block mb-1">City</label>
                <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-ink/60 block mb-1">State / Province</label>
                <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-ink/60 block mb-1">ZIP / Postal code</label>
                <input required value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-ink/60 block mb-1">Country</label>
                <input required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-ink/60 block mb-1">Phone number</label>
                <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>

          <div className="border border-line rounded-xl p-6 bg-white/60">
            <h2 className="tick-label text-muted mb-4">Payment method</h2>
            <div className="space-y-2">
              <label className="flex items-center gap-3 border border-line rounded-lg p-3 cursor-pointer has-[:checked]:border-rust">
                <input type="radio" name="payment" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} className="accent-rust" />
                <span className="text-sm">Cash on delivery</span>
              </label>
              <label className="flex items-center gap-3 border border-line rounded-lg p-3 cursor-pointer has-[:checked]:border-rust">
                <input type="radio" name="payment" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} className="accent-rust" />
                <span className="text-sm">Card (demo — no real charge)</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={placing}
            className="w-full md:w-auto bg-ink text-paper px-8 py-3.5 rounded-full font-medium hover:bg-rust transition-colors disabled:opacity-50"
          >
            {placing ? "Placing order…" : `Place order — $${total.toFixed(2)}`}
          </button>
        </form>

        <div className="border border-line rounded-xl p-6 h-fit bg-white/60 sticky top-24">
          <h2 className="tick-label text-muted mb-4">Order summary</h2>
          <ul className="space-y-2 mb-4 text-sm max-h-56 overflow-y-auto scrollbar-none">
            {items.map(({ product, quantity }) => (
              <li key={product._id} className="flex justify-between gap-2">
                <span className="text-ink/70 line-clamp-1">{product.name} × {quantity}</span>
                <span className="font-mono shrink-0">
                  ${((product.discountPrice || product.price) * quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="divider-dashed pt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="font-mono">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span></div>
            <div className="flex justify-between font-semibold pt-1"><span>Total</span><span className="font-mono">${total.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
