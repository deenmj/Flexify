// backend/routes/vehicleRoutes.js
import express from "express";
import mongoose from "mongoose";
import { requireVehicleAccess } from "../middleware/vehicleAccess.js";
import { protect, protectOptional } from "../middleware/authMiddleware.js";
import { upload } from "../utils/upload.js";
import {
  listVehicles,
  getVehicleById,
  getMyVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  toggleVehicleStatus,
  getMakes,
  getModels,
  getPublicStats,
  trackContactClick,
} from "../controllers/vehicleController.js";

const router = express.Router();

router.param("id", (req, res, next, value) => {
  const id = value.split("--").pop();
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid vehicle ID" });
  req.params.id = id;
  next();
});

// Public
router.get("/stats/public", getPublicStats);
router.get("/", listVehicles);
router.get("/makes", getMakes);
router.get("/models/:makeId", getModels);
router.get("/my", protect, getMyVehicles);
router.post("/:id/contact-click", trackContactClick);
router.get("/:id", protectOptional, getVehicleById);

// Owner CRUD
router.post("/", protect, upload.array("photos", 10), createVehicle);
router.put("/:id", protect, requireVehicleAccess, upload.array("photos", 10), updateVehicle);
router.delete("/:id", protect, deleteVehicle);
router.patch("/:id/status", protect, toggleVehicleStatus);

export default router;


