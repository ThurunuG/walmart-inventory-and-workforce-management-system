import Transaction from "../models/Transaction.js";
import Product from "../models/Product.js";

// Generate custom transactionId
const generateTransactionId = async () => {
  const transactions = await Transaction.find({}, { transactionId: 1 });
  let maxId = 0;

  transactions.forEach(tx => {
    const num = parseInt(tx.transactionId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });

  const newIdNum = maxId + 1;
  return "txn" + newIdNum.toString().padStart(3, "0");
};

// Helper: Adjust stock
const adjustStock = async (products, type, revert = false) => {
  for (const p of products) {
    const prod = await Product.findById(p.product);
    if (!prod) continue;

    let qtyChange = p.quantity;

    if (revert) {
      if (type === "Stock In" || type === "Return") {
        prod.quantity -= qtyChange;
      } else if (type === "Sale" || type === "Stock Out") {
        prod.quantity += qtyChange;
      }
    } else {
      if (type === "Stock In" || type === "Return") {
        prod.quantity += qtyChange;
      } else if (type === "Sale" || type === "Stock Out") {
        if (prod.quantity < qtyChange) {
          throw new Error(`Not enough stock for product ${prod.name}. Available: ${prod.quantity}, Requested: ${qtyChange}`);
        }
        prod.quantity -= qtyChange;
      }
    }

    if (prod.quantity < 0) {
      throw new Error(`Stock for product ${prod.name} would go negative.`);
    }

    await prod.save();
  }
};

// Add Transaction
export const addTransaction = async (req, res) => {
  try {
    const {
      storeId,
      employeeId,
      products,
      transactionType,
      transactionDate,
      totalAmount,
      currency,
      status
    } = req.body;

    if (req.user.role === "employee" && req.user._id.toString() !== employeeId) {
      return res.status(403).json({ success: false, message: "Employees can only create transactions for themselves." });
    }

    if (!storeId || !employeeId || !products?.length || !transactionType || !transactionDate) {
      return res.status(400).json({ success: false, message: "Missing required fields." });
    }

    for (const p of products) {
      const prod = await Product.findById(p.product);
      if (!prod) return res.status(404).json({ success: false, message: `Product not found: ${p.product}` });
    }

    const transactionId = await generateTransactionId();

    const transaction = new Transaction({
      transactionId,
      storeId,
      employeeId,
      products,
      transactionType: transactionType.trim(),
      transactionDate,
      totalAmount,
      currency: (currency || "USD").trim(),
      status: (status || "Pending").trim()
    });

    await adjustStock(products, transactionType);

    await transaction.save();

    res.status(201).json({ success: true, transaction });
  } catch (err) {
    console.error("Add Transaction Error:", err.message);
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get all Transactions
export const getTransactions = async (req, res) => {
  try {
    let transactions;

    if (req.user.role === "admin") {
      transactions = await Transaction.find()
        .populate("storeId", "name location")
        .populate("employeeId", "userId name username")
        .populate("products.product", "productId name price")
        .sort({ createdAt: -1 });
    } else {
      transactions = await Transaction.find({ employeeId: req.user._id })
        .populate("storeId", "name location")
        .populate("employeeId", "userId name username")
        .populate("products.product", "productId name price")
        .sort({ createdAt: -1 });
    }

    res.status(200).json({ success: true, transactions });
  } catch (err) {
    console.error("Get Transactions Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get single Transaction by ID
export const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findById(id)
      .populate("storeId", "name location")
      .populate("employeeId", "userId name username")
      .populate("products.product", "productId name price");

    if (!transaction) return res.status(404).json({ success: false, message: "Transaction not found" });

    if (req.user.role === "employee" && transaction.employeeId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only view your own transactions." });
    }

    res.status(200).json({ success: true, transaction });
  } catch (err) {
    console.error("Get Transaction By ID Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update Transaction
export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ success: false, message: "Transaction not found" });

    if (req.user.role === "employee" && transaction.employeeId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only update your own transactions." });
    }

    // Revert old stock adjustments
    await adjustStock(transaction.products, transaction.transactionType, true);

    // Apply new stock adjustments (validation will run here)
    await adjustStock(updates.products || transaction.products, updates.transactionType || transaction.transactionType);

    const updatedTransaction = await Transaction.findByIdAndUpdate(id, updates, { new: true });

    res.status(200).json({ success: true, transaction: updatedTransaction });
  } catch (err) {
    console.error("Update Transaction Error:", err.message);
    res.status(400).json({ success: false, message: err.message });
  }
};

// Delete Transaction (admin only)
export const deleteTransaction = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Only admins can delete transactions." });
    }

    const { id } = req.params;
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ success: false, message: "Transaction not found" });

    await adjustStock(transaction.products, transaction.transactionType, true);

    await Transaction.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: "Transaction deleted successfully" });
  } catch (err) {
    console.error("Delete Transaction Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
