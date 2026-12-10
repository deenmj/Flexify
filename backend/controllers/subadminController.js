import Vehicle from "../models/Vehicle.js";
import VehicleMake from "../models/VehicleMake.js";
import VehicleModel from "../models/VehicleModel.js";
import { sendApprovalEmail, sendRejectionEmail } from "../utils/notifier.js";

export const getPendingVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ status: "pending" })
      .populate("owner", "name email role profilePic")
      .sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const approveVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate("owner");
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    vehicle.status = "active";
    vehicle.rejectionReason = null;
    vehicle.rejectionComment = null;
    vehicle.rejectedAt = null;
    await vehicle.save();

    if (vehicle.owner) sendApprovalEmail(vehicle.owner, "Vehicle", vehicle.title);
    res.json({ message: "Vehicle approved and now active", vehicle });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const rejectVehicle = async (req, res) => {
  const { reason, comment } = req.body;
  if (!reason) return res.status(400).json({ message: "Rejection reason is required" });

  try {
    const vehicle = await Vehicle.findById(req.params.id).populate("owner");
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    vehicle.status = "rejected";
    vehicle.rejectionReason = reason;
    vehicle.rejectionComment = comment;
    vehicle.rejectedAt = new Date();
    await vehicle.save();

    if (vehicle.owner) sendRejectionEmail(vehicle.owner, "Vehicle", reason, comment);
    res.json({ message: "Vehicle rejected", vehicle });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getSubadminStats = async (req, res) => {
  try {
    const [pendingVehicles, pendingMakes, pendingModels, totalVehicles] = await Promise.all([
      Vehicle.countDocuments({ status: "pending" }),
      VehicleMake.countDocuments({ approved: false }),
      VehicleModel.countDocuments({ approved: false }),
      Vehicle.countDocuments({ status: "active" }),
    ]);
    res.json({ pendingVehicles, pendingMakes, pendingModels, totalVehicles });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getPendingMakes = async (req, res) => {
  try {
    res.json(await VehicleMake.find({ approved: false }).populate("createdBy", "name email"));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getPendingModels = async (req, res) => {
  try {
    res.json(await VehicleModel.find({ approved: false }).populate("make").populate("createdBy", "name email"));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const approveMake = async (req, res) => {
  try {
    const make = await VehicleMake.findById(req.params.id);
    if (!make) return res.status(404).json({ message: "Make not found" });
    if (req.body?.newName?.trim()) make.name = req.body.newName.trim();
    make.approved = true;
    await make.save();
    res.json({ message: "Make approved", make });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const approveModel = async (req, res) => {
  try {
    const model = await VehicleModel.findById(req.params.id);
    if (!model) return res.status(404).json({ message: "Model not found" });
    if (req.body?.newName?.trim()) model.name = req.body.newName.trim();
    model.approved = true;
    await model.save();
    res.json({ message: "Model approved", model });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteMake = async (req, res) => {
  try {
    await VehicleMake.findByIdAndDelete(req.params.id);
    res.json({ message: "Make deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteModel = async (req, res) => {
  try {
    await VehicleModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Model deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
