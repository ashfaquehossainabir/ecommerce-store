import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

const Home = () => {
  const [groups, setGroups] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/products/grouped-by-category"),
      api.get("/products?featured=true&limit=4"),
    ])
      .then(([groupedRes, featuredRes]) => {
        setGroups(groupedRes.data);
        setFeatured(featuredRes.data.products);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-5 pt-14 pb-16 grid md:grid-cols-5 gap-10 items-end">
        <div className="md:col-span-3">
          <p className="tick-label text-rust mb-4">The weekly stock list — 08 Jul</p>
          <h1 className="font-display text-5xl md:text-6xl leading-[1.05] tracking-tight text-ink">
            Goods worth
            <br />
            <span className="italic font-normal">keeping around.</span>
          </h1>
          <p className="mt-5 text-ink/70 max-w-md leading-relaxed">
            A small, well-edited general store. Electronics, apparel, home
            goods and accessories — each item chosen because it earns its
            shelf space.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 mt-7 bg-ink text-paper px-6 py-3 rounded-full text-sm font-medium hover:bg-rust transition-colors"
          >
            Browse the full catalogue <ArrowRight size={16} />
          </Link>
        </div>
        <div className="md:col-span-2 divider-dashed pt-6 md:border-t-0 md:pt-0 md:pl-8 md:border-l border-line">
          <p className="tick-label text-muted mb-3">On the shelf today</p>
          <ul className="space-y-2 text-sm">
            {groups.slice(0, 4).map((g) => (
              <li key={g.category._id} className="flex justify-between border-b border-line/70 pb-2">
                <span>{g.category.name}</span>
                <span className="font-mono text-muted">{g.products.length} items</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="shelf-rule max-w-7xl mx-auto" />

      {loading && (
        <div className="max-w-7xl mx-auto px-5 py-20 text-center text-muted">Loading the shelves…</div>
      )}

      {/* Featured */}
      {!loading && featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 py-14">
          <div className="flex items-baseline justify-between mb-6">
            <h2 className="font-display text-2xl">Featured this week</h2>
            <Link to="/products?featured=true" className="text-sm text-rust flex items-center gap-1 hover:underline">
              See all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Category rows */}
      {!loading &&
        groups.map((g) => (
          <section key={g.category._id} className="max-w-7xl mx-auto px-5 py-10">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <p className="tick-label text-muted mb-1">Section</p>
                <h2 className="font-display text-2xl">{g.category.name}</h2>
              </div>
              <Link
                to={`/products?category=${g.category._id}`}
                className="text-sm text-rust flex items-center gap-1 hover:underline shrink-0"
              >
                View section <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {g.products.slice(0, 4).map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        ))}

      {!loading && groups.length === 0 && (
        <div className="max-w-7xl mx-auto px-5 py-24 text-center">
          <p className="font-display text-2xl mb-2">The shelves are empty, for now.</p>
          <p className="text-muted text-sm">Check back once the admin has added some products.</p>
        </div>
      )}
    </div>
  );
};

export default Home;
