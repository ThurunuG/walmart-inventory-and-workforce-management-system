import mongoose from "mongoose";

// Product Schema
const productSchema = new mongoose.Schema({
  productId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  brandId: { type: mongoose.Schema.Types.ObjectId, ref: "Brand", required: true },      
  quantity: { type: Number, default: 0 },
  price: { type: Number, required: true },
  currency: { type: String, default: "USD" },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true }, 
  imageUrl: { type: String, required: true },
}, { timestamps: true, versionKey: false });

const Product = mongoose.model("Product", productSchema);
export default Product;
