import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import api, { resolveImage } from "../api/axios";
import StatusBadge from "../components/StatusBadge";

const STEPS = ["initializing", "in-progress", "delivered"];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="max-w-4xl mx-auto px-5 py-24 text-center text-muted">Loading…</div>;
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-24 text-center">
        <p className="font-display text-2xl mb-2">Order not found</p>
        <Link to="/orders" className="text-rust text-sm hover:underline">Back to order history</Link>
      </div>
    );
  }

  const stepIndex = STEPS.indexOf(order.status);
  const isCancelled = order.status === "cancelled";

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <p className="tick-label text-rust mb-2">Order #{order._id.slice(-8).toUpperCase()}</p>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <h1 className="font-display text-3xl">Order details</h1>
        <StatusBadge status={order.status} />
      </div>

      {/* Progress tracker */}
      {!isCancelled && (
        <div className="flex items-center mb-10">
          {STEPS.map((step, i) => (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-3 h-3 rounded-full ${
                    i <= stepIndex ? "bg-rust" : "bg-line"
                  }`}
                />
                <span className="tick-label mt-2 text-muted text-center whitespace-nowrap">
                  {step.replace("-", " ")}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-2 ${i < stepIndex ? "bg-rust" : "bg-line"}`} />
              )}
            </div>
          ))}
        </div>
      )}
      {isCancelled && (
        <div className="mb-10 text-sm text-ink/60 border border-line rounded-lg p-4 bg-white/60">
          This order was cancelled. Any reserved stock has been returned.
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2 space-y-3">
          <h2 className="tick-label text-muted mb-2">Items</h2>
          {order.items.map((item) => {
            const img = resolveImage(item.image);
            return (
              <div key={item.product} className="flex gap-4 border border-line rounded-xl p-4 bg-white/60">
                <div className="w-16 h-16 rounded-lg bg-paper-dim overflow-hidden shrink-0">
                  {img ? (
                    <img src={img} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted">
                      <ImageOff size={18} />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted">Qty {item.quantity}</p>
                </div>
                <p className="font-mono self-center">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            );
          })}
        </div>

        <div className="space-y-6">
          <div className="border border-line rounded-xl p-5 bg-white/60">
            <h2 className="tick-label text-muted mb-3">Shipping to</h2>
            <p className="text-sm leading-relaxed">
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}<br />
              {order.shippingAddress.country}<br />
              {order.shippingAddress.phone}
            </p>
          </div>
          <div className="border border-line rounded-xl p-5 bg-white/60 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">${order.itemsPrice.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="font-mono">{order.shippingPrice === 0 ? "Free" : `$${order.shippingPrice.toFixed(2)}`}</span></div>
            <div className="divider-dashed pt-2 flex justify-between font-semibold">
              <span>Total</span><span className="font-mono">${order.totalPrice.toFixed(2)}</span>
            </div>
            <p className="text-xs text-muted pt-1 capitalize">Payment: {order.paymentMethod === "cod" ? "Cash on delivery" : "Card"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
