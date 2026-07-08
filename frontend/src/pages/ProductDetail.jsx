import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ImageOff, Minus, Plus, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import api, { resolveImage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        setActiveImg(0);
        setQty(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add items to your cart");
      navigate("/login", { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    addToCart(product, qty);
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-5 py-24 text-center text-muted">Loading…</div>;
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-5 py-24 text-center">
        <p className="font-display text-2xl mb-2">Product not found</p>
        <Link to="/products" className="text-rust text-sm hover:underline">Back to catalogue</Link>
      </div>
    );
  }

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const images = product.images?.length ? product.images : [null];
  const outOfStock = product.stock <= 0;

  return (
    <div className="max-w-7xl mx-auto px-5 py-10">
      <div className="text-xs text-muted mb-6 tick-label">
        <Link to="/products" className="hover:text-rust">All products</Link>
        {" / "}
        <Link to={`/products?category=${product.category?._id}`} className="hover:text-rust">
          {product.category?.name}
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <div className="aspect-square bg-paper-dim rounded-xl overflow-hidden mb-3">
            {images[activeImg] ? (
              <img
                src={resolveImage(images[activeImg])}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted">
                <ImageOff size={48} strokeWidth={1} />
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 ${
                    i === activeImg ? "border-rust" : "border-transparent"
                  }`}
                >
                  {img ? (
                    <img src={resolveImage(img)} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-paper-dim" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="tick-label text-muted mb-2">{product.category?.name}</p>
          <h1 className="font-display text-3xl md:text-4xl mb-4">{product.name}</h1>

          <div className="price-tag text-2xl mb-6">
            {hasDiscount && (
              <span className="text-muted line-through text-lg mr-2">${product.price.toFixed(2)}</span>
            )}
            <span className={hasDiscount ? "text-rust font-semibold" : "font-semibold"}>
              ${(product.discountPrice || product.price).toFixed(2)}
            </span>
          </div>

          <p className="text-ink/70 leading-relaxed mb-8">{product.description}</p>

          <div className="flex items-center gap-2 mb-6 text-sm">
            <span className={`w-2 h-2 rounded-full ${outOfStock ? "bg-ink/30" : "bg-pine"}`} />
            {outOfStock ? (
              <span className="text-muted">Out of stock</span>
            ) : (
              <span className="text-ink/70">{product.stock} in stock</span>
            )}
          </div>

          {!outOfStock && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-line rounded-full overflow-hidden">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 hover:bg-paper-dim transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center font-mono text-sm">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="px-3 py-2 hover:bg-paper-dim transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-ink text-paper px-8 py-3.5 rounded-full font-medium hover:bg-rust transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-ink"
          >
            <ShoppingBag size={17} />
            {outOfStock ? "Out of stock" : "Add to cart"}
          </button>
          {!isAuthenticated && !outOfStock && (
            <p className="text-xs text-muted mt-3">You'll need to sign in to add this to your cart.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
