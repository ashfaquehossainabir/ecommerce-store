import express from "express";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

// @route  GET /api/categories
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch categories", error: error.message });
  }
});

// @route  POST /api/categories  (admin)
router.post("/", protect, admin, async (req, res) => {
  try {
    const { name, description, image } = req.body;
    if (!name) return res.status(400).json({ message: "Category name is required" });

    const exists = await Category.findOne({ name: new RegExp(`^${name}$`, "i") });
    if (exists) return res.status(409).json({ message: "Category already exists" });

    const category = await Category.create({ name, description, image });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Could not create category", error: error.message });
  }
});

// @route  PUT /api/categories/:id  (admin)
router.put("/:id", protect, admin, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });

    const { name, description, image } = req.body;
    if (name) category.name = name;
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    await category.save();
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: "Could not update category", error: error.message });
  }
});

// @route  DELETE /api/categories/:id  (admin)
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const inUse = await Product.countDocuments({ category: req.params.id });
    if (inUse > 0) {
      return res.status(400).json({
        message: `Cannot delete: ${inUse} product(s) still use this category`,
      });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete category", error: error.message });
  }
});

export default router;
