import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/mine")
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <p className="tick-label text-rust mb-2">Your history</p>
      <h1 className="font-display text-3xl mb-8">Order history</h1>

      {loading ? (
        <div className="text-center py-16 text-muted">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-display text-xl mb-2">No orders yet</p>
          <Link to="/products" className="text-rust text-sm hover:underline">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="block border border-line rounded-xl p-5 bg-white/60 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <p className="tick-label text-muted">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink/70">
                  {order.items.length} item{order.items.length !== 1 && "s"}
                </span>
                <span className="font-mono font-semibold">${order.totalPrice.toFixed(2)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
