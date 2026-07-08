import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Package, ListOrdered, Tags, ArrowLeft } from "lucide-react";

const navItems = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/orders", label: "Orders", icon: ListOrdered },
];

const AdminLayout = () => {
  return (
    <div className="max-w-7xl mx-auto px-5 py-8 grid md:grid-cols-[220px_1fr] gap-8">
      <aside className="md:sticky md:top-24 h-fit">
        <p className="tick-label text-rust mb-4">Admin</p>
        <nav className="flex md:flex-col gap-1 overflow-x-auto scrollbar-none">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  isActive ? "bg-ink text-paper" : "text-ink/70 hover:bg-paper-dim"
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/"
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm text-muted hover:bg-paper-dim mt-2 whitespace-nowrap"
          >
            <ArrowLeft size={16} />
            Back to store
          </NavLink>
        </nav>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
