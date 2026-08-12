import bcrypt from "bcrypt";
import User from "../models/User.js";

// Generate custom userId 
const generateUserId = async () => {
  const users = await User.find({}, { userId: 1 });
  let maxId = 0;

  users.forEach(user => {
    const num = parseInt(user.userId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });

  const newIdNum = maxId + 1;
  return "user" + newIdNum.toString().padStart(3, "0");
};

// Add User
export const addUser = async (req, res) => {
  try {
    const { name, email, username, password, role, jobRole, shift, isAdmin } = req.body;

    if (!name || !email || !username || !password) {
      return res.status(400).json({ success: false, message: "Name, email, username, and password are required." });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) return res.status(400).json({ success: false, message: "Email or username already exists." });

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = await generateUserId();

    const user = new User({
      userId,
      name: name.trim(),
      email: email.trim(),
      username: username.trim(),
      password: hashedPassword,
      role,
      jobRole,
      shift,
      isAdmin
    });

    await user.save();
    res.status(201).json({ success: true, user });
  } catch (err) {
    console.error("Add User Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get All Users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({ success: true, users });
  } catch (err) {
    console.error("Get Users Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get User by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, user });
  } catch (err) {
    console.error("Get User Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update User
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updates, { new: true }).select("-password");
    if (!updatedUser) return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, user: updatedUser });
  } catch (err) {
    console.error("Update User Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete User
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete User Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
