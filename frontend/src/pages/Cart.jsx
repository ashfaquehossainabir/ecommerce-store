import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ImageOff, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { resolveImage } from "../api/axios";

const Cart = () => {
  const { items, updateQuantity, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center">
        <p className="font-display text-2xl mb-2">Your cart is empty</p>
        <p className="text-muted text-sm mb-6">Add something from the shelves to get started.</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-ink text-paper px-6 py-3 rounded-full text-sm font-medium hover:bg-rust transition-colors"
        >
          Browse products <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + shipping;

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <p className="tick-label text-rust mb-2">{items.length} item{items.length !== 1 && "s"}</p>
      <h1 className="font-display text-3xl mb-8">Your cart</h1>

      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2 space-y-4">
          {items.map(({ product, quantity }) => {
            const price = product.discountPrice || product.price;
            const img = resolveImage(product.images?.[0]);
            return (
              <div
                key={product._id}
                className="flex gap-4 border border-line rounded-xl p-4 bg-white/60"
              >
                <div className="w-20 h-20 rounded-lg bg-paper-dim overflow-hidden shrink-0">
                  {img ? (
                    <img src={img} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted">
                      <ImageOff size={20} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${product._id}`} className="font-medium hover:text-rust transition-colors line-clamp-1">
                    {product.name}
                  </Link>
                  <p className="price-tag text-sm text-ink/70 mt-1">${price.toFixed(2)}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-line rounded-full overflow-hidden">
                      <button
                        onClick={() => updateQuantity(product._id, quantity - 1)}
                        className="px-2.5 py-1 hover:bg-paper-dim transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center font-mono text-xs">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product._id, Math.min(product.stock, quantity + 1))}
                        className="px-2.5 py-1 hover:bg-paper-dim transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(product._id)}
                      className="text-muted hover:text-rust transition-colors"
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="border border-line rounded-xl p-6 h-fit bg-white/60 sticky top-24">
          <h2 className="tick-label text-muted mb-4">Order summary</h2>
          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between">
              <span className="text-ink/70">Subtotal</span>
              <span className="font-mono">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/70">Shipping</span>
              <span className="font-mono">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
            </div>
          </div>
          <div className="divider-dashed pt-3 mb-5 flex justify-between font-semibold">
            <span>Total</span>
            <span className="font-mono">${total.toFixed(2)}</span>
          </div>
          <button
            onClick={() => navigate("/checkout")}
            className="w-full bg-ink text-paper py-3 rounded-full font-medium hover:bg-rust transition-colors"
          >
            Proceed to checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
