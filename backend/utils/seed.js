import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

dotenv.config();

const run = async () => {
  await connectDB();

  console.log("Clearing existing data...");
  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({})]);

  console.log("Creating admin user...");
  const admin = await User.create({
    name: "Store Admin",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
  });

  console.log("Creating demo customer...");
  await User.create({
    name: "Demo Customer",
    email: "customer@example.com",
    password: "customer123",
    role: "customer",
  });

  console.log("Creating categories...");
  const categoryNames = ["Electronics", "Apparel", "Home & Living", "Accessories"];
  const categories = await Category.insertMany(
    categoryNames.map((name) => ({ name, description: `${name} products` }))
  );

  console.log("Creating products...");
  const sampleProducts = [
    { name: "Wireless Headphones", price: 89.99, category: "Electronics" },
    { name: "Smart Watch", price: 149.99, category: "Electronics" },
    { name: "Bluetooth Speaker", price: 59.99, category: "Electronics" },
    { name: "Cotton T-Shirt", price: 19.99, category: "Apparel" },
    { name: "Denim Jacket", price: 69.99, category: "Apparel" },
    { name: "Running Shoes", price: 79.99, category: "Apparel" },
    { name: "Ceramic Vase", price: 34.99, category: "Home & Living" },
    { name: "Table Lamp", price: 44.99, category: "Home & Living" },
    { name: "Leather Wallet", price: 29.99, category: "Accessories" },
    { name: "Sunglasses", price: 24.99, category: "Accessories" },
  ];

  for (const p of sampleProducts) {
    const cat = categories.find((c) => c.name === p.category);
    await Product.create({
      name: p.name,
      description: `${p.name} - high quality product built to last. Great value and reliable performance.`,
      price: p.price,
      category: cat._id,
      stock: Math.floor(Math.random() * 40) + 10,
      featured: Math.random() > 0.6,
      images: [],
      createdBy: admin._id,
    });
  }

  console.log("Seed complete!");
  console.log("Admin login: admin@example.com / admin123");
  console.log("Customer login: customer@example.com / customer123");
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
