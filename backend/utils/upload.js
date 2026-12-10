import multer from "multer";
import { imageFileFilter } from "./imageValidation.js";
import { vehicleStorage } from "./cloudinary.js";

// Cloudinary storage for vehicles
export const upload = multer({
  storage: vehicleStorage,
  limits: {
    fileSize: 1024 * 1024 * 10, // 10MB limit
  },
  fileFilter: imageFileFilter,
});
