import Product from "../models/Product.js";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper: upload buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "products" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

// Generate custom productId
const generateProductId = async () => {
  const products = await Product.find({}, { productId: 1 });
  let maxId = 0;
  products.forEach(prod => {
    const num = parseInt(prod.productId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });
  return "prod" + String(maxId + 1).padStart(3, "0");
};

// Add product with image upload
export const addProduct = async (req, res) => {
  try {
    const { name, description, categoryId, brandId, quantity, price, currency, supplierId } = req.body;

    if (!name || !description || !categoryId || !brandId || !price || !supplierId || !req.file) {
      return res.status(400).json({ success: false, message: "Missing required fields or image" });
    }

    // Upload image to Cloudinary
    const result = await uploadToCloudinary(req.file.buffer);

    const productId = await generateProductId();

    const product = new Product({
      productId,
      name: name.trim(),
      description: description.trim(),
      categoryId,
      brandId,
      quantity: quantity || 0,
      price,
      currency: currency || "USD",
      supplierId,
      imageUrl: result.secure_url,
    });

    await product.save();
    res.status(201).json({ success: true, product });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: "Product ID already exists. Try again." });
    }
    console.error("Add Product Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("categoryId", "name")
      .populate("brandId", "name")
      .populate("supplierId", "name");
    res.status(200).json({ success: true, products });
  } catch (err) {
    console.error("Get Products Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get product by MongoDB _id
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id)
      .populate("categoryId", "name")
      .populate("brandId", "name")
      .populate("supplierId", "name");

    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    res.status(200).json({ success: true, product });
  } catch (err) {
    console.error("Get Product Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update product by MongoDB _id
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Handle optional image update
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      updates.imageUrl = result.secure_url;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updates, { new: true });
    if (!updatedProduct) return res.status(404).json({ success: false, message: "Product not found" });

    res.status(200).json({ success: true, product: updatedProduct });
  } catch (err) {
    console.error("Update Product Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete product by MongoDB _id
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Product not found" });

    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    console.error("Delete Product Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
