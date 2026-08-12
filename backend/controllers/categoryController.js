import Category from "../models/Category.js";

// Generate custom categoryId
const generateCategoryId = async () => {
  const categories = await Category.find({}, { categoryId: 1 });
  let maxId = 0;

  categories.forEach(cat => {
    const num = parseInt(cat.categoryId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });

  const newIdNum = maxId + 1;
  return "cat" + newIdNum.toString().padStart(3, "0");
};

// Add category
export const addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) {
      return res.status(400).json({ success: false, message: "Name and description are required" });
    }

    const categoryId = await generateCategoryId();
    const category = new Category({ categoryId, name: name.trim(), description: description.trim() });

    await category.save();
    res.status(201).json({ success: true, category });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: "Category ID already exists. Try again." });
    }
    console.error("Add Category Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.status(200).json({ success: true, categories });
  } catch (err) {
    console.error("Get Categories Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get category by _id
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id); // use Mongo _id
    if (!category) return res.status(404).json({ success: false, message: "Category not found" });

    res.status(200).json({ success: true, category });
  } catch (err) {
    console.error("Get Category Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update category by _id
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const updatedCategory = await Category.findByIdAndUpdate(
      id, 
      { name: name?.trim(), description: description?.trim() },
      { new: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.status(200).json({ success: true, category: updatedCategory });
  } catch (err) {
    console.error("Update Category Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete category by _id
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Category.findByIdAndDelete(id); // use Mongo _id

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (err) {
    console.error("Delete Category Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
