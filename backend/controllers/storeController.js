import Store from "../models/Store.js";

// Generate custom storeId
const generateStoreId = async () => {
  const stores = await Store.find({}, { storeId: 1 });
  let maxId = 0;

  stores.forEach(store => {
    const num = parseInt(store.storeId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });

  const newIdNum = maxId + 1;
  return "store" + newIdNum.toString().padStart(3, "0");
};

// Add store
export const addStore = async (req, res) => {
  try {
    const { name, location, storeType } = req.body;
    if (!name || !location) {
      return res.status(400).json({ success: false, message: "Name and location are required" });
    }

    const storeId = await generateStoreId();

    const store = new Store({
      storeId,
      name: name.trim(),
      location: location.trim(),
      storeType: storeType?.trim() || "Retail"
    });

    await store.save();
    res.status(201).json({ success: true, store });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: "Store ID already exists. Try again." });
    }
    console.error("Add Store Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all stores
export const getStores = async (req, res) => {
  try {
    const stores = await Store.find();
    res.status(200).json({ success: true, stores });
  } catch (err) {
    console.error("Get Stores Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get store by MongoDB _id
export const getStoreById = async (req, res) => {
  try {
    const { id } = req.params;
    const store = await Store.findById(id);
    if (!store) return res.status(404).json({ success: false, message: "Store not found" });

    res.status(200).json({ success: true, store });
  } catch (err) {
    console.error("Get Store Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update store by MongoDB _id
export const updateStore = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updatedStore = await Store.findByIdAndUpdate(id, updates, { new: true });
    if (!updatedStore) return res.status(404).json({ success: false, message: "Store not found" });

    res.status(200).json({ success: true, store: updatedStore });
  } catch (err) {
    console.error("Update Store Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete store by MongoDB _id
export const deleteStore = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Store.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Store not found" });

    res.status(200).json({ success: true, message: "Store deleted successfully" });
  } catch (err) {
    console.error("Delete Store Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
