import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

const VALID_STATUSES = ["initializing", "in-progress", "delivered", "cancelled"];

// @route  POST /api/orders  (logged-in customer places an order)
router.post("/", protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order must include at least one item" });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required" });
    }

    // Re-validate items and prices against the database (never trust client prices)
    const orderItems = [];
    let itemsPrice = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Not enough stock for "${product.name}"` });
      }

      const price = product.discountPrice || product.price;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price,
        quantity: item.quantity,
      });
      itemsPrice += price * item.quantity;

      product.stock -= item.quantity;
      await product.save();
    }

    const shippingPrice = itemsPrice > 100 ? 0 : 9.99;
    const totalPrice = itemsPrice + shippingPrice;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || "cod",
      itemsPrice,
      shippingPrice,
      totalPrice,
      status: "initializing",
      statusHistory: [{ status: "initializing" }],
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: "Could not place order", error: error.message });
  }
});

// @route  GET /api/orders/mine  (customer's own order history)
router.get("/mine", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch your orders", error: error.message });
  }
});

// @route  GET /api/orders/:id  (owner or admin)
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to view this order" });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch order", error: error.message });
  }
});

// ---------- Admin routes ----------

// @route  GET /api/orders  (admin) - all orders, optional ?status= filter
router.get("/", protect, admin, async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const orders = await Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch orders", error: error.message });
  }
});

// @route  GET /api/orders/stats/summary  (admin) - counts per status
router.get("/stats/summary", protect, admin, async (req, res) => {
  try {
    const counts = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 }, revenue: { $sum: "$totalPrice" } } },
    ]);
    const summary = {
      initializing: 0,
      "in-progress": 0,
      delivered: 0,
      cancelled: 0,
      totalOrders: 0,
      totalRevenue: 0,
    };
    counts.forEach((c) => {
      summary[c._id] = c.count;
      summary.totalOrders += c.count;
      if (c._id !== "cancelled") summary.totalRevenue += c.revenue;
    });
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch order stats", error: error.message });
  }
});

// @route  PUT /api/orders/:id/status  (admin) - update order status
router.put("/:id/status", protect, admin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${VALID_STATUSES.join(", ")}` });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // If cancelling, restock the items
    if (status === "cancelled" && order.status !== "cancelled") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    order.status = status;
    order.statusHistory.push({ status });
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Could not update order status", error: error.message });
  }
});

export default router;
