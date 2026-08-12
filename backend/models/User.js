import mongoose from "mongoose";

// Define enumerations for roles and shifts
const rolesEnum = ["Inventory Manager", "Stock Clerk", "Warehouse Associate", "Procurement Officer"];
const shiftsEnum = ["Morning", "Afternoon", "Night"];
const userRolesEnum = ["admin", "employee"];

// User schema
const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true }, 
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: userRolesEnum, 
    default: "employee" ,
    required: true 
  },
  jobRole: {
    type: String,
    enum: rolesEnum,
    required: function() { return this.role === "employee"; }, 
    default: null
  },
  shift: {
    type: String,
    enum: shiftsEnum,
    required: function() { return this.role === "employee"; }, 
    default: null
  },
  isAdmin: { type: Boolean, default: false, required: true },
}, { timestamps: true, versionKey: false });

const User = mongoose.model("User", userSchema);
export default User;
