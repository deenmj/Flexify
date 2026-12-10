import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ["role_change", "user_delete", "user_promote", "user_info_update", "user_status_change", "vehicle_delete", "booking_cancel", "vehicle_create_for_user"],
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "performedByModel",
    required: true,
  },
  performedByModel: { type: String, enum: ["User", "Staff"], default: "User" },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "targetUserModel",
  },
  targetUserModel: { type: String, enum: ["User", "Staff"], default: "User" },
  resourceType: { type: String, enum: ["vehicle", "booking"] },
  resourceId: { type: mongoose.Schema.Types.ObjectId },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Indexes for fast chronological retrieval
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;
