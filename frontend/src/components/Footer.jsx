import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-line mt-24 bg-ink text-paper/80">
    <div className="max-w-7xl mx-auto px-5 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
      <div>
        <div className="font-display text-xl text-paper mb-2">Fieldnote /mkt</div>
        <p className="text-sm text-paper/60 max-w-xs">
          A well-edited general store — electronics, apparel, home goods and
          accessories, chosen with care.
        </p>
      </div>
      <div>
        <div className="tick-label text-paper/50 mb-3">Shop</div>
        <ul className="space-y-2 text-sm">
          <li><Link to="/products" className="hover:text-rust transition-colors">All products</Link></li>
          <li><Link to="/" className="hover:text-rust transition-colors">Categories</Link></li>
        </ul>
      </div>
      <div>
        <div className="tick-label text-paper/50 mb-3">Account</div>
        <ul className="space-y-2 text-sm">
          <li><Link to="/login" className="hover:text-rust transition-colors">Sign in</Link></li>
          <li><Link to="/orders" className="hover:text-rust transition-colors">Order history</Link></li>
        </ul>
      </div>
      <div>
        <div className="tick-label text-paper/50 mb-3">Store info</div>
        <p className="text-sm text-paper/60">Mon–Sat, 9am–6pm<br />support@fieldnote.example</p>
      </div>
    </div>
    <div className="border-t border-paper/10 py-4 text-center text-xs text-paper/40">
      © {new Date().getFullYear()} Fieldnote Market. Demo storefront for learning purposes.
    </div>
  </footer>
);

export default Footer;
