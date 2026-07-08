import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Search, User, Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(search.trim() ? `/products?search=${encodeURIComponent(search.trim())}` : "/products");
    setMenuOpen(false);
  };

  const navLink =
    "text-sm tracking-wide text-ink/80 hover:text-rust transition-colors";

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur border-b border-line">
      <div className="max-w-7xl mx-auto px-5">
        <div className="flex items-center justify-between h-16 gap-6">
          <Link to="/" className="flex items-baseline gap-1 shrink-0">
            <span className="font-display text-2xl font-semibold tracking-tight text-ink">
              Fieldnote
            </span>
            <span className="tick-label text-rust">/mkt</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            <Link to="/" className={navLink}>Home</Link>
            <Link to="/products" className={navLink}>All Products</Link>
            {isAdmin && (
              <Link to="/admin" className={navLink}>Admin</Link>
            )}
          </nav>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm items-center relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="w-full bg-paper-dim/70 border border-line rounded-full py-2 pl-4 pr-9 text-sm focus:outline-none focus:border-rust transition-colors"
            />
            <button type="submit" aria-label="Search" className="absolute right-3 text-muted hover:text-rust">
              <Search size={16} />
            </button>
          </form>

          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative text-ink hover:text-rust transition-colors" aria-label="Cart">
              <ShoppingBag size={21} />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-rust text-paper text-[10px] font-mono rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-3">
                <Link to="/orders" className="flex items-center gap-1.5 text-sm text-ink/80 hover:text-rust transition-colors">
                  <User size={16} />
                  {user.name.split(" ")[0]}
                </Link>
                <button onClick={logout} aria-label="Log out" className="text-muted hover:text-rust transition-colors">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden md:block text-sm font-medium px-4 py-1.5 border border-ink rounded-full hover:bg-ink hover:text-paper transition-colors">
                Sign in
              </Link>
            )}

            <button className="md:hidden text-ink" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-line bg-paper px-5 py-4 space-y-4">
          <form onSubmit={handleSearch} className="flex items-center relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products…"
              className="w-full bg-paper-dim/70 border border-line rounded-full py-2 pl-4 pr-9 text-sm focus:outline-none focus:border-rust"
            />
            <button type="submit" className="absolute right-3 text-muted"><Search size={16} /></button>
          </form>
          <nav className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMenuOpen(false)} className={navLink}>Home</Link>
            <Link to="/products" onClick={() => setMenuOpen(false)} className={navLink}>All Products</Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-1.5 text-sm text-rust">
                <LayoutDashboard size={15} /> Admin dashboard
              </Link>
            )}
            {isAuthenticated ? (
              <>
                <Link to="/orders" onClick={() => setMenuOpen(false)} className={navLink}>My orders ({user.name.split(" ")[0]})</Link>
                <button onClick={() => { logout(); setMenuOpen(false); }} className="text-left text-sm text-muted">
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-rust">Sign in</Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
