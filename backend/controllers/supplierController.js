import Supplier from "../models/Supplier.js";

// Generate custom supplierId
const generateSupplierId = async () => {
  const suppliers = await Supplier.find({}, { supplierId: 1 });
  let maxId = 0;

  suppliers.forEach(supp => {
    const num = parseInt(supp.supplierId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });

  const newIdNum = maxId + 1;
  return "supp" + newIdNum.toString().padStart(3, "0");
};

// Add supplier
export const addSupplier = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Name is required" });

    const supplierId = await generateSupplierId();

    const supplier = new Supplier({
      supplierId,
      name: name.trim(),
      phone: phone?.trim() || "",
      email: email?.trim() || "",
      address: address?.trim() || ""
    });

    await supplier.save();
    res.status(201).json({ success: true, supplier });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: "Supplier ID already exists. Try again." });
    }
    console.error("Add Supplier Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all suppliers
export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find();
    res.status(200).json({ success: true, suppliers });
  } catch (err) {
    console.error("Get Suppliers Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get supplier by MongoDB _id
export const getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;
    const supplier = await Supplier.findById(id);
    if (!supplier) return res.status(404).json({ success: false, message: "Supplier not found" });

    res.status(200).json({ success: true, supplier });
  } catch (err) {
    console.error("Get Supplier Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update supplier by MongoDB _id
export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updatedSupplier = await Supplier.findByIdAndUpdate(id, updates, { new: true });
    if (!updatedSupplier) return res.status(404).json({ success: false, message: "Supplier not found" });

    res.status(200).json({ success: true, supplier: updatedSupplier });
  } catch (err) {
    console.error("Update Supplier Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete supplier by MongoDB _id
export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Supplier.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Supplier not found" });

    res.status(200).json({ success: true, message: "Supplier deleted successfully" });
  } catch (err) {
    console.error("Delete Supplier Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
