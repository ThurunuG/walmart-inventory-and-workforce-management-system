import mongoose from "mongoose";

// Category schema
const categorySchema = new mongoose.Schema({
  categoryId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
}, { timestamps: true, versionKey: false });

const Category = mongoose.model("Category", categorySchema);
export default Category;
