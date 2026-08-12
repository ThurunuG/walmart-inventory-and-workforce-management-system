import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Authentication Middleware
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check for Bearer token
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "No token provided." });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      // Verify token
      decoded = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret");
    } catch (err) {
      return res.status(401).json({ success: false, message: "Invalid or expired token." });
    }

    // Find user by custom string userId
    const user = await User.findOne({ userId: decoded.userId }).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Attach user info to request for easy access
    req.user = user;
    req.userRole = user.role;
    req.userJobRole = user.jobRole || null;
    req.userShift = user.shift || null;

    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// Role-based Authorization Middleware
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Access forbidden: insufficient permissions" });
    }

    next();
  };
};

export default authMiddleware;
