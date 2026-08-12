import Brand from "../models/Brand.js";

// Generate custom brandId
const generateBrandId = async () => {
  const brands = await Brand.find({}, { brandId: 1 });
  let maxId = 0;

  brands.forEach(b => {
    const num = parseInt(b.brandId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });

  const newIdNum = maxId + 1;
  return "brand" + newIdNum.toString().padStart(3, "0");
};

// Create brand
export const addBrand = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) return res.status(400).json({ success: false, message: "Name and description required" });

    const brandId = await generateBrandId();
    const brand = new Brand({ brandId, name: name.trim(), description: description.trim() });

    await brand.save();
    res.status(201).json({ success: true, brand });
  } catch (err) {
    console.error("Add Brand Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all brands
export const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find();
    res.status(200).json({ success: true, brands });
  } catch (err) {
    console.error("Get Brands Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get brand by MongoDB _id
export const getBrandById = async (req, res) => {
  try {
    const { id } = req.params;
    const brand = await Brand.findById(id);
    if (!brand) return res.status(404).json({ success: false, message: "Brand not found" });

    res.status(200).json({ success: true, brand });
  } catch (err) {
    console.error("Get Brand Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update brand by MongoDB _id
export const updateBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const updatedBrand = await Brand.findByIdAndUpdate(
      id,
      { name: name?.trim(), description: description?.trim() },
      { new: true }
    );

    if (!updatedBrand) return res.status(404).json({ success: false, message: "Brand not found" });

    res.status(200).json({ success: true, brand: updatedBrand });
  } catch (err) {
    console.error("Update Brand Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete brand by MongoDB _id
export const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Brand.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Brand not found" });

    res.status(200).json({ success: true, message: "Brand deleted successfully" });
  } catch (err) {
    console.error("Delete Brand Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
