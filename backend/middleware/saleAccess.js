import mongoose from 'mongoose';
import VehicleSale from '../models/VehicleSale.js';

// Reject unauthorized edits before image uploads reach cloud storage.
export const requireSaleAccess = async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid sale listing ID' });
  try {
    const sale = await VehicleSale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Sale listing not found' });
    const owner = sale.listedBy?.toString() === req.user._id.toString();
    const staff = ['staff', 'subadmin', 'admin', 'superadmin'].includes(req.user.role);
    if (!owner && !staff) return res.status(403).json({ message: 'You cannot change this sale listing' });
    req.sale = sale;
    next();
  } catch {
    res.status(500).json({ message: 'Could not load sale listing' });
  }
};
