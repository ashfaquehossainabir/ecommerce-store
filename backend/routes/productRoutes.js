import express from "express";
import Product from "../models/Product.js";
import { protect, admin } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// @route  GET /api/products
// Supports: ?category=slugOrId&search=term&featured=true&page=1&limit=12&sort=price_asc
router.get("/", async (req, res) => {
  try {
    const { category, search, featured, page = 1, limit = 12, sort } = req.query;
    const query = {};

    if (category) {
      query.category = category;
    }
    if (featured === "true") {
      query.featured = true;
    }
    if (search) {
      query.$text = { $search: search };
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "newest") sortOption = { createdAt: -1 };

    const pageNum = Math.max(parseInt(page), 1);
    const limitNum = Math.min(parseInt(limit) || 12, 50);

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate("category", "name slug")
        .sort(sortOption)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch products", error: error.message });
  }
});

// @route  GET /api/products/grouped-by-category
// Used by the homepage to show product rows per category.
router.get("/grouped-by-category", async (req, res) => {
  try {
    const Category = (await import("../models/Category.js")).default;
    const categories = await Category.find().sort({ name: 1 });

    const groups = await Promise.all(
      categories.map(async (cat) => {
        const products = await Product.find({ category: cat._id })
          .sort({ createdAt: -1 })
          .limit(8)
          .populate("category", "name slug");
        return { category: cat, products };
      })
    );

    res.json(groups.filter((g) => g.products.length > 0));
  } catch (error) {
    res.status(500).json({ message: "Could not fetch grouped products", error: error.message });
  }
});

// @route  GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category", "name slug");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(404).json({ message: "Product not found" });
  }
});

// @route  POST /api/products  (admin) - supports up to 5 images
router.post("/", protect, admin, upload.array("images", 5), async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, stock, featured } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: "Name, description, price and category are required" });
    }

    const images = (req.files || []).map((f) => `/uploads/${f.filename}`);

    const product = await Product.create({
      name,
      description,
      price,
      discountPrice: discountPrice || null,
      category,
      stock: stock || 0,
      featured: featured === "true" || featured === true,
      images,
      createdBy: req.user._id,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: "Could not create product", error: error.message });
  }
});

// @route  PUT /api/products/:id  (admin)
router.put("/:id", protect, admin, upload.array("images", 5), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const { name, description, price, discountPrice, category, stock, featured, keepImages } = req.body;

    if (name) product.name = name;
    if (description) product.description = description;
    if (price !== undefined) product.price = price;
    if (discountPrice !== undefined) product.discountPrice = discountPrice || null;
    if (category) product.category = category;
    if (stock !== undefined) product.stock = stock;
    if (featured !== undefined) product.featured = featured === "true" || featured === true;

    // keepImages: JSON array of existing image paths the admin wants to retain
    let finalImages = product.images;
    if (keepImages) {
      try {
        finalImages = JSON.parse(keepImages);
      } catch {
        // ignore malformed input, keep existing images
      }
    }
    const newImages = (req.files || []).map((f) => `/uploads/${f.filename}`);
    product.images = [...finalImages, ...newImages];

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Could not update product", error: error.message });
  }
});

// @route  DELETE /api/products/:id  (admin)
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete product", error: error.message });
  }
});

export default router;
