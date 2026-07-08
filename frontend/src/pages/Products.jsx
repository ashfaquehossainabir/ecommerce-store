import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = parseInt(searchParams.get("page") || "1");

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, sort };
    if (category) params.category = category;
    if (search) params.search = search;

    api
      .get("/products", { params })
      .then((res) => {
        setProducts(res.data.products);
        setPages(res.data.pages);
      })
      .finally(() => setLoading(false));
  }, [category, search, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 py-10">
      <div className="mb-8">
        <p className="tick-label text-rust mb-2">Full catalogue</p>
        <h1 className="font-display text-3xl md:text-4xl">
          {search ? `Results for "${search}"` : "All products"}
        </h1>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters */}
        <aside className="md:w-56 shrink-0">
          <div className="flex items-center gap-2 mb-3 text-muted">
            <SlidersHorizontal size={14} />
            <span className="tick-label">Category</span>
          </div>
          <ul className="space-y-1 mb-8">
            <li>
              <button
                onClick={() => updateParam("category", "")}
                className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${
                  !category ? "bg-ink text-paper" : "hover:bg-paper-dim"
                }`}
              >
                All categories
              </button>
            </li>
            {categories.map((c) => (
              <li key={c._id}>
                <button
                  onClick={() => updateParam("category", c._id)}
                  className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${
                    category === c._id ? "bg-ink text-paper" : "hover:bg-paper-dim"
                  }`}
                >
                  {c.name}
                </button>
              </li>
            ))}
          </ul>

          <div className="tick-label text-muted mb-3">Sort by</div>
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="w-full border border-line rounded-lg px-3 py-2 text-sm bg-white/60 focus:outline-none focus:border-rust"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </aside>

        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="text-center py-24 text-muted">Loading products…</div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-display text-xl mb-1">No products found</p>
              <p className="text-muted text-sm">Try a different category or search term.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => updateParam("page", p)}
                      className={`w-8 h-8 rounded-full text-sm font-mono transition-colors ${
                        p === page ? "bg-ink text-paper" : "hover:bg-paper-dim text-ink/70"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
