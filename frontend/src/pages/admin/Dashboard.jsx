import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Loader, CheckCircle2, XCircle, DollarSign, ArrowRight } from "lucide-react";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="border border-line rounded-xl p-5 bg-white/60">
    <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-4 ${accent}`}>
      <Icon size={16} />
    </div>
    <p className="tick-label text-muted mb-1">{label}</p>
    <p className="font-display text-2xl">{value}</p>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/orders/stats/summary"), api.get("/orders")])
      .then(([statsRes, ordersRes]) => {
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data.slice(0, 6));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-16 text-muted">Loading dashboard…</div>;

  return (
    <div>
      <p className="tick-label text-rust mb-2">Store overview</p>
      <h1 className="font-display text-3xl mb-8">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={Clock} label="Initializing" value={stats.initializing} accent="bg-gold/15 text-gold" />
        <StatCard icon={Loader} label="In progress" value={stats["in-progress"]} accent="bg-rust/10 text-rust" />
        <StatCard icon={CheckCircle2} label="Delivered" value={stats.delivered} accent="bg-pine/10 text-pine" />
        <StatCard icon={XCircle} label="Cancelled" value={stats.cancelled} accent="bg-ink/10 text-ink/50" />
      </div>

      <div className="border border-line rounded-xl p-6 bg-white/60 mb-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-pine/10 text-pine flex items-center justify-center">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="tick-label text-muted">Total revenue (excl. cancelled)</p>
            <p className="font-display text-2xl">${stats.totalRevenue.toFixed(2)}</p>
          </div>
        </div>
        <p className="text-sm text-muted">{stats.totalOrders} total orders placed</p>
      </div>

      <div className="flex items-baseline justify-between mb-4">
        <h2 className="tick-label text-muted">Recent orders</h2>
        <Link to="/admin/orders" className="text-sm text-rust flex items-center gap-1 hover:underline">
          View all <ArrowRight size={14} />
        </Link>
      </div>

      <div className="border border-line rounded-xl overflow-hidden bg-white/60">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left tick-label text-muted">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((order) => (
              <tr key={order._id} className="border-b border-line/60 last:border-0">
                <td className="px-4 py-3">
                  <Link to={`/admin/orders`} className="font-mono text-xs hover:text-rust">
                    #{order._id.slice(-8).toUpperCase()}
                  </Link>
                </td>
                <td className="px-4 py-3">{order.user?.name || "—"}</td>
                <td className="px-4 py-3 font-mono">${order.totalPrice.toFixed(2)}</td>
                <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
              </tr>
            ))}
            {recentOrders.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted">No orders yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
