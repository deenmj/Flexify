import Vehicle from '../models/Vehicle.js';

// Authorization precedes uploads, so someone else's listing cannot receive files.
export const requireVehicleAccess = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    const owner = vehicle.owner?.toString() === req.user._id.toString();
    const admin = ['admin', 'superadmin', 'subadmin'].includes(req.user.role);
    if (!owner && !admin) return res.status(403).json({ message: 'You cannot change this rental listing' });
    req.vehicle = vehicle;
    next();
  } catch {
    res.status(500).json({ message: 'Could not load rental listing' });
  }
};
