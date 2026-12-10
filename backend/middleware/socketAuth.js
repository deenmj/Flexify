import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Staff from "../models/Staff.js";

export const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.split(" ")[1];
    if (!token) return next(new Error("No token provided"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let user;
    if (decoded.isStaff) {
      user = await Staff.findById(decoded.id).select("-password");
      if (!user) user = await User.findById(decoded.id).select("-password");
    } else {
      user = await User.findById(decoded.id).select("-password");
      if (user && ['staff', 'admin', 'superadmin'].includes(user.role)) {
        const staffUser = await Staff.findOne({ email: user.email }).select("-password");
        if (staffUser) user = staffUser;
      }
      if (!user) user = await Staff.findById(decoded.id).select("-password");
    }

    if (!user) return next(new Error("User not found"));

    if (["blocked", "deleted"].includes(user.status)) return next(new Error("Account suspended"));
    socket.user = user;
    next();
  } catch (err) {
    next(new Error("Authentication error"));
  }
};
