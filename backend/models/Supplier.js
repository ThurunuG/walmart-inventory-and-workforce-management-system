import mongoose from "mongoose";

// Supplier Schema
const supplierSchema = new mongoose.Schema({
  supplierId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  address: { type: String, required: true },
}, { timestamps: true, versionKey: false });

const Supplier = mongoose.model("Supplier", supplierSchema);
export default Supplier;
