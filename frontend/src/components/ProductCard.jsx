import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { resolveImage } from "../api/axios";

const ProductCard = ({ product }) => {
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const img = resolveImage(product.images?.[0]);
  const outOfStock = product.stock <= 0;

  return (
    <Link
      to={`/products/${product._id}`}
      className="group block bg-white/60 border border-line rounded-xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="aspect-square bg-paper-dim relative overflow-hidden">
        {img ? (
          <img
            src={img}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted">
            <ImageOff size={32} strokeWidth={1.2} />
          </div>
        )}
        {product.featured && (
          <span className="absolute top-2 left-2 tick-label bg-gold text-ink px-2 py-0.5 rounded-full text-[10px]">
            Featured
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 bg-ink/60 flex items-center justify-center">
            <span className="tick-label text-paper text-xs">Out of stock</span>
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="tick-label text-muted mb-1">{product.category?.name}</p>
        <h3 className="font-medium text-ink leading-snug mb-2 line-clamp-2">{product.name}</h3>
        <div className="price-tag text-ink">
          {hasDiscount && (
            <span className="text-muted line-through text-sm mr-1.5">${product.price.toFixed(2)}</span>
          )}
          <span className={hasDiscount ? "text-rust font-semibold" : "font-semibold"}>
            ${(product.discountPrice || product.price).toFixed(2)}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
