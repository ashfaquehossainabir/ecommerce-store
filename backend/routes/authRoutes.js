import express from "express";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route  POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    res.status(201).json({ token, user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
});

// @route  POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);
    res.json({ token, user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
});

// @route  GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

// @route  PUT /api/auth/me
router.put("/me", protect, async (req, res) => {
  try {
    const { name, address } = req.body;
    if (name) req.user.name = name;
    if (address) req.user.address = { ...req.user.address, ...address };
    await req.user.save();
    res.json({ user: req.user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Could not update profile", error: error.message });
  }
});

// @route  POST /api/auth/create-admin
// One-time-use helper protected by a setup key from .env, so the very first
// admin account can be created without directly editing the database.
router.post("/create-admin", async (req, res) => {
  try {
    const { name, email, password, setupKey } = req.body;
    if (!setupKey || setupKey !== process.env.ADMIN_SETUP_KEY) {
      return res.status(403).json({ message: "Invalid setup key" });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      existing.role = "admin";
      await existing.save();
      return res.json({ message: "Existing user promoted to admin", user: existing.toSafeObject() });
    }
    const user = await User.create({ name, email, password, role: "admin" });
    res.status(201).json({ message: "Admin created", user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ message: "Could not create admin", error: error.message });
  }
});

export default router;
