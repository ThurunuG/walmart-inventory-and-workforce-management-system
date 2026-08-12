import mongoose from "mongoose";

// Enumerations for transaction types and statuses
const transactionTypesEnum = ["Sale", "Stock In", "Stock Out", "Return"];
const transactionStatusEnum = ["Pending", "Completed", "Cancelled"];

// Sub-schema for products in a transaction
const transactionProductSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  quantity: { type: Number, required: true, min: 1 }
}, { _id: false }); 

// Main transaction schema
const transactionSchema = new mongoose.Schema({
  transactionId: { type: String, required: true, unique: true }, 
  storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  products: {
    type: [transactionProductSchema],
    required: true,
    validate: {
      validator: (val) => val.length > 0,
      message: "At least one product is required"
    }
  },
  transactionType: { type: String, enum: transactionTypesEnum, required: true },
  transactionDate: { type: Date, required: true },
  totalAmount: { type: Number, default: 0, min: 0 },
  currency: { type: String, default: "USD" },
  status: { type: String, enum: transactionStatusEnum, default: "Pending" }
}, { timestamps: true, versionKey: false });

// Optional: pre-save hook to ensure totalAmount is non-negative
transactionSchema.pre("save", function(next) {
  if (this.totalAmount < 0) this.totalAmount = 0;
  next();
});

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
