import express from 'express';
import multer from 'multer';
import { imageFileFilter } from '../utils/imageValidation.js';
import { protect, isMasterCEO } from '../middleware/authMiddleware.js';
import {getSocialLinks,updateSocialLinks} from '../controllers/socialController.js';
import { getContactDetails, updateContactDetails, getFounders, updateFounders, deleteFounder, getMaintenanceMode, toggleMaintenanceMode } from '../controllers/settingsController.js';

const router = express.Router();

router.get('/social',getSocialLinks);
router.put('/social',protect,updateSocialLinks);

// Contact details
router.route('/contact')
  .get(getContactDetails)
  .put(protect, updateContactDetails);

// Founders — use memory storage so Cloudinary upload happens in the controller
// This prevents route-module-load failures if Cloudinary env vars are missing
const founderUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10, fields: 1, fieldSize: 128 * 1024 }, // 5MB
  fileFilter: imageFileFilter,
});

router.get('/founders', getFounders);
router.put('/founders', protect, isMasterCEO, founderUpload.any(), updateFounders);
router.delete('/founders/:index', protect, deleteFounder);

// Maintenance Mode
router.route('/maintenance')
  .get(getMaintenanceMode)
  .put(protect, toggleMaintenanceMode);

export default router;



