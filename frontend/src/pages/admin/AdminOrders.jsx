import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";

const STATUS_OPTIONS = ["initializing", "in-progress", "delivered", "cancelled"];
const FILTERS = [
  { value: "", label: "All orders" },
  { value: "initializing", label: "Initializing" },
  { value: "in-progress", label: "In progress" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);

  const load = (status) => {
    setLoading(true);
    api
      .get("/orders", { params: status ? { status } : {} })
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(filter), [filter]);

  const handleStatusChange = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order marked as ${status.replace("-", " ")}`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update status");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="tick-label text-rust mb-2">Fulfillment</p>
          <h1 className="font-display text-3xl">Orders</h1>
        </div>
        <div className="flex gap-1 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs tick-label transition-colors ${
                filter === f.value ? "bg-ink text-paper" : "border border-line text-ink/60 hover:bg-paper-dim"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-muted">No orders in this view</div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order._id} className="border border-line rounded-xl bg-white/60 overflow-hidden">
              <button
                onClick={() => setExpanded(expanded === order._id ? null : order._id)}
                className="w-full flex flex-wrap items-center justify-between gap-3 p-5 text-left"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="tick-label text-muted">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-sm font-medium mt-0.5">{order.user?.name}</p>
                    <p className="text-xs text-muted">{order.user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  <span className="font-mono text-sm">${order.totalPrice.toFixed(2)}</span>
                  <span className="text-xs text-muted">
                    {new Date(order.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
              </button>

              {expanded === order._id && (
                <div className="border-t border-line p-5 bg-paper-dim/30">
                  <div className="grid sm:grid-cols-2 gap-6 mb-5">
                    <div>
                      <p className="tick-label text-muted mb-2">Items</p>
                      <ul className="text-sm space-y-1">
                        {order.items.map((item) => (
                          <li key={item.product} className="flex justify-between">
                            <span className="text-ink/70">{item.name} × {item.quantity}</span>
                            <span className="font-mono">${(item.price * item.quantity).toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="tick-label text-muted mb-2">Shipping to</p>
                      <p className="text-sm text-ink/70 leading-relaxed">
                        {order.shippingAddress.street}, {order.shippingAddress.city}<br />
                        {order.shippingAddress.state} {order.shippingAddress.zip}, {order.shippingAddress.country}<br />
                        {order.shippingAddress.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="tick-label text-muted">Update status</span>
                    <select
                      value={order.status}
                      disabled={updating === order._id}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="border border-line rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-rust disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s.replace("-", " ")}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
