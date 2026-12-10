import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { isMasterCEO } from "../middleware/authMiddleware.js";
import Staff from "../models/Staff.js";

const router = express.Router();

// Get all staff members
router.get("/staff", protect, isMasterCEO, async (req, res) => {
  try {
    const staff = await Staff.find({ role: { $ne: "superadmin" } }).select("-password");
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;


