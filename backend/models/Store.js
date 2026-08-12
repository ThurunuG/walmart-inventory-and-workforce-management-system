import mongoose from "mongoose";

// Store Schema
const storeSchema = new mongoose.Schema({
  storeId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  location: { type: String, required: true },
  storeType: { type: String },
}, { timestamps: true, versionKey: false });

const Store = mongoose.model("Store", storeSchema);
export default Store;
