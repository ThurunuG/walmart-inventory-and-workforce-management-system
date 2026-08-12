import mongoose from "mongoose";

// Brand schema
const brandSchema = new mongoose.Schema({
  brandId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true},
}, { timestamps: true, versionKey: false});

const Brand = mongoose.model("Brand", brandSchema);
export default Brand;
