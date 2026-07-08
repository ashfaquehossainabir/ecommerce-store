import mongoose from "mongoose";
import slugify from "slugify";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0, default: null },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    images: [{ type: String }],
    stock: { type: Number, required: true, default: 0, min: 0 },
    featured: { type: Boolean, default: false },
    ratingsAverage: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

productSchema.pre("validate", function (next) {
  if (this.name) {
    this.slug =
      slugify(this.name, { lower: true, strict: true }) +
      "-" +
      Math.random().toString(36).substring(2, 7);
  }
  next();
});

productSchema.index({ name: "text", description: "text" });

export default mongoose.model("Product", productSchema);
