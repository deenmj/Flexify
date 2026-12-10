import AuditLog from "../models/AuditLog.js";

/**
 * Log a critical administrative action.
 * Silent fail to ensure main action is not blocked.
 */
export const logAdminAction = async (req, action, targetUserId, details = {}, targetModel = "User") => {
  try {
    if (!req.user || !["admin", "subadmin", "superadmin"].includes(req.user.role)) return;
    const resourceType = action === "vehicle_delete" ? "vehicle" : action === "booking_cancel" ? "booking" : undefined;
    const log = new AuditLog({
      action,
      performedBy: req.user._id,
      performedByModel: req.user.constructor?.modelName === "Staff" ? "Staff" : "User",
      targetUser: resourceType ? undefined : targetUserId,
      targetUserModel: targetModel === "Staff" ? "Staff" : "User",
      resourceType,
      resourceId: resourceType ? targetUserId : undefined,
      details,
      ipAddress: req.ip || req.headers["x-forwarded-for"] || req.connection?.remoteAddress,
      userAgent: req.headers["user-agent"],
    });

    await log.save();
  } catch (err) {
    console.error("Audit log failed to save:", err);
  }
};
