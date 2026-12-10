import express from "express";
import mongoose from "mongoose";
import { requireSaleAccess } from "../middleware/saleAccess.js";
import { protect } from "../middleware/authMiddleware.js";
import VehicleSale from "../models/VehicleSale.js";
import { upload } from "../utils/upload.js";
import { deleteCloudinaryImages, extractPublicIds, extractPublicIdsFromImages } from "../utils/cloudinaryHelpers.js";

const router = express.Router();

const requireSalesCreateAccess = (req, res, next) => {
  const isStaff = ["admin", "superadmin", "staff", "subadmin"].includes(req.user?.role);
  if (isStaff || req.user?.hasSalesAccess === true) return next();
  return res.status(403).json({
    message: "Sales management access approval is required to list vehicles for sale. Please submit a request for review first.",
  });
};

const parseStringList = (value, field) => {
  if (value === undefined) return undefined;
  try {
    const list = typeof value === "string" ? JSON.parse(value) : value;
    if (!Array.isArray(list) || list.some(item => typeof item !== "string")) throw new Error();
    return list;
  } catch {
    const error = new Error(field + " must be an array of strings");
    error.status = 400;
    throw error;
  }
};

/**
 * @route   POST /api/sales/vehicles
 * @desc    Create a new vehicle listing for sale
 * @access  Private (listing owner or authorized staff)
 */
router.post("/vehicles", protect, requireSalesCreateAccess, upload.array("images", 10), async (req, res) => {
  const uploadedPublicIds = extractPublicIds(req.files);
  try {
    const {
      make,
      model,
      year,
      registrationNumber,
      vin,
      mileage,
      fuelType,
      transmission,
      condition,
      category,
      askingPrice,
      isNegotiable,
      title,
      description,
      seoTags,
      contactNumber,
      contactPreference,
      listingType,
      sellerDisplayName,
      originalOwnerDetails: ownerDetailsStr,
      status,
    } = req.body;

    const isStaff = ["admin", "superadmin", "staff", "subadmin"].includes(req.user.role);

    let originalOwnerDetails;
    if (!isStaff) {
      // Use the current account contact details for regular sellers.
      originalOwnerDetails = {
        name: sellerDisplayName || req.user.name,
        phone: contactNumber || req.user.phone || '',
        email: req.user.email || '',
      };
    } else {
      try {
        originalOwnerDetails = ownerDetailsStr ? JSON.parse(ownerDetailsStr) : null;
      } catch (e) {
        return res.status(400).json({ message: "Invalid owner details format" });
      }
    }

    // Process uploaded images from Cloudinary
    const images = req.files ? req.files.map((file) => file.path) : [];

    // Validate required fields and identify specifically which ones are missing
    const missing = [];
    if (!make) missing.push("Make");
    if (!model) missing.push("Model");
    if (!year) missing.push("Year");
    if (!mileage && mileage !== 0) missing.push("Mileage");
    if (!fuelType) missing.push("Fuel Type");
    if (!transmission) missing.push("Transmission");
    if (!condition) missing.push("Condition");
    if (!askingPrice && askingPrice !== 0) missing.push("Asking Price");
    if (!title) missing.push("Title");
    if (isStaff) {
      if (!originalOwnerDetails?.name) missing.push("Owner/Seller Name");
      if (!originalOwnerDetails?.phone) missing.push("Owner Phone");
    } else {
      if (!sellerDisplayName && !req.user.name) missing.push("Seller Display Name");
    }

    if (missing.length > 0) {
      await deleteCloudinaryImages(uploadedPublicIds);
      return res.status(400).json({ 
        message: `Please provide all required fields: ${missing.join(", ")}`,
        missingFields: missing 
      });
    }

    const newSale = new VehicleSale({
      make,
      model,
      year,
      registrationNumber,
      vin,
      mileage,
      fuelType,
      transmission,
      condition,
      category: parseStringList(category, "Category") || [],
      askingPrice,
      isNegotiable: isNegotiable === 'true' || isNegotiable === true,
      title,
      description,
      seoTags: parseStringList(seoTags, "SEO tags") || [],
      contactNumber,
      contactPreference: contactPreference || 'whatsapp',
      listingType: isStaff ? "staff" : "user",
      sellerDisplayName: sellerDisplayName || (!isStaff ? req.user.name : undefined),
      images: images || [],
      location: {
        type: "Point",
        coordinates: [79.8612, 6.9271],
        address: "Sri Lanka"
      },
      listedBy: req.user._id, // Owner or Staff creating it
      assignedStaff: isStaff ? {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
      } : null,
      originalOwnerDetails,
      status: status || "Available",
    });

    const savedSale = await newSale.save();
    res.status(201).json(savedSale);
  } catch (error) {
    await deleteCloudinaryImages(uploadedPublicIds);
    console.error(`[POST /api/sales/vehicles] Error creating vehicle sale by user ${req.user?._id}:`, {
      message: error.message,
      name: error.name,
      validationErrors: error.errors ? Object.keys(error.errors) : null,
    });
    
    // Send a useful HTTP response
    if (error.name === 'ValidationError') {
      const firstErr = Object.values(error.errors || {})[0]?.message;
      return res.status(400).json({ 
        message: firstErr || "Validation Error",
        error: error.message,
        fields: Object.keys(error.errors || {})
      });
    }

    res.status(error.status || 500).json({
      message: "Internal Server Error during vehicle creation", 
      error: error.message 
    });
  }
});

/**
 * @route   PUT /api/sales/vehicles/:id
 * @desc    Update an existing vehicle listing for sale
 * @access  Private (listing owner or authorized staff)
 */
router.put("/vehicles/:id", protect, requireSaleAccess, upload.array("images", 10), async (req, res) => {
  const newlyUploadedPublicIds = extractPublicIds(req.files);
  try {
    const sale = req.sale;
    const isStaff = ["admin", "superadmin", "staff", "subadmin"].includes(req.user.role);
    const previousImages = [...(sale.images || [])];

    const {
      make, model, year, registrationNumber, vin, mileage, fuelType, transmission,
      condition, category, askingPrice, isNegotiable, title, description,
      seoTags, contactNumber, contactPreference, listingType, sellerDisplayName,
      originalOwnerDetails: ownerDetailsStr, status,
      existingImages: existingImagesStr
    } = req.body;

    if (ownerDetailsStr) {
      try {
        sale.originalOwnerDetails = JSON.parse(ownerDetailsStr);
      } catch (e) {
        return res.status(400).json({ message: "Invalid owner details format" });
      }
    }

    const existingImages = existingImagesStr === undefined
      ? previousImages
      : parseStringList(existingImagesStr, "Existing images");
    if (existingImages.some(image => !previousImages.includes(image))) {
      await deleteCloudinaryImages(newlyUploadedPublicIds);
      return res.status(400).json({ message: "Existing images must belong to this listing" });
    }
    const newImages = req.files ? req.files.map(file => file.path) : [];
    if (existingImages.length + newImages.length > 10) {
      await deleteCloudinaryImages(newlyUploadedPublicIds);
      return res.status(400).json({ message: "At most 10 images are allowed" });
    }
    const removedImages = existingImagesStr === undefined
      ? []
      : previousImages.filter(image => !existingImages.includes(image));
    sale.images = [...existingImages, ...newImages];

    if (make) sale.make = make;
    if (model) sale.model = model;
    if (year) sale.year = year;
    if (registrationNumber !== undefined) sale.registrationNumber = registrationNumber;
    if (vin) sale.vin = vin;
    if (mileage !== undefined) sale.mileage = mileage;
    if (fuelType) sale.fuelType = fuelType;
    if (transmission) sale.transmission = transmission;
    if (condition) sale.condition = condition;
    if (category !== undefined) sale.category = parseStringList(category, "Category");
    if (askingPrice !== undefined) sale.askingPrice = askingPrice;
    if (isNegotiable !== undefined) sale.isNegotiable = isNegotiable === 'true' || isNegotiable === true;
    if (title) sale.title = title;
    if (description) sale.description = description;
    if (seoTags !== undefined) sale.seoTags = parseStringList(seoTags, "SEO tags");
    if (contactNumber) sale.contactNumber = contactNumber;
    if (contactPreference) sale.contactPreference = contactPreference;
    if (isStaff && listingType) sale.listingType = listingType;
    if (sellerDisplayName !== undefined) sale.sellerDisplayName = sellerDisplayName;
    if (status) sale.status = status;

    const savedSale = await sale.save();
    await deleteCloudinaryImages(extractPublicIdsFromImages(removedImages));
    res.json(savedSale);
  } catch (error) {
    await deleteCloudinaryImages(newlyUploadedPublicIds);
    console.error(`[PUT /api/sales/vehicles/:id] Error updating vehicle sale ${req.params.id} by user ${req.user?._id}:`, {
      message: error.message,
      name: error.name,
      validationErrors: error.errors ? Object.keys(error.errors) : null,
    });
    
    if (error.name === 'ValidationError') {
      const firstErr = Object.values(error.errors || {})[0]?.message;
      return res.status(400).json({ 
        message: firstErr || "Validation Error",
        error: error.message,
        fields: Object.keys(error.errors || {})
      });
    }

    res.status(error.status || 500).json({
      message: "Internal Server Error during vehicle update", 
      error: error.message 
    });
  }
});

/**
 * @route   GET /api/sales/staff/vehicles
 * @desc    Get all active vehicle sales with full details for staff
 * @access  Private (listing owner or authorized staff)
 */
router.get("/staff/vehicles", protect, async (req, res) => {
  try {
    const isStaff = ['staff', 'admin', 'superadmin', 'subadmin'].includes(req.user.role);
    const query = isStaff ? {} : { 'listedBy': req.user._id };
    
    const sales = await VehicleSale.find(query)
    .sort("-createdAt");
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

/**
 * @route   GET /api/sales/vehicles
 * @desc    Get all active vehicle sales (Public or Staff)
 * @access  Public
 */
router.get("/vehicles", async (req, res) => {
  try {
    const { 
      search, 
      category, 
      minPrice, 
      maxPrice, 
      location, 
      condition, 
      transmission, 
      datePublished 
    } = req.query;
    
    let query = { status: { $in: ["Available", "New", "Sold Out"] } };

    const minimum = minPrice === undefined ? undefined : Number(minPrice);
    const maximum = maxPrice === undefined ? undefined : Number(maxPrice);
    if ([minimum, maximum].some(value => value !== undefined && (!Number.isFinite(value) || value < 0)) || (minimum !== undefined && maximum !== undefined && minimum > maximum)) {
      return res.status(400).json({ message: "Invalid sale price range" });
    }
    
    if (category && category !== 'All') {
      query.category = { $in: category.split(',') };
    }
    
    if (minPrice || maxPrice) {
      query.askingPrice = {};
      if (minPrice) query.askingPrice.$gte = Number(minPrice);
      if (maxPrice) query.askingPrice.$lte = Number(maxPrice);
    }

    if (condition) {
      query.condition = condition;
    }

    if (transmission) {
      query.transmission = transmission;
    }

    if (datePublished) {
      const days = parseInt(datePublished, 10);
      if (!isNaN(days) && days > 0) {
        const dateLimit = new Date();
        dateLimit.setDate(dateLimit.getDate() - days);
        query.createdAt = { $gte: dateLimit };
      }
    }
    
    if (search) {
      const searchRegex = new RegExp(String(search).replace(/[|\\{}()[\]^$+*?.]/g, "\\$&"), "i");
      query.$or = [
        { title: searchRegex },
        { make: searchRegex },
        { model: searchRegex },
        { description: searchRegex }
      ];
    }
    
    if (location) {
      const locationRegex = new RegExp(String(location).replace(/[|\\{}()[\]^$+*?.]/g, "\\$&"), "i");
      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          { 'location.address': locationRegex }
        ];
        delete query.$or;
      } else {
        query['location.address'] = locationRegex;
      }
    }

    const sales = await VehicleSale.find(query)
    .select("-originalOwnerDetails")
    .sort("-createdAt");
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

/**
 * @route   GET /api/sales/vehicles/:id
 * @desc    Get a single vehicle sale by ID
 * @access  Public
 */
router.get("/vehicles/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid sale listing ID" });
    const sale = await VehicleSale.findById(req.params.id)
      .select("-originalOwnerDetails");
      
    if (!sale) {
      return res.status(404).json({ message: "Sale listing not found" });
    }
    
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

/**
 * @route   PUT /api/sales/vehicles/:id/status
 * @desc    Update vehicle sale status
 * @access  Private (listing owner or authorized staff)
 */
router.put("/vehicles/:id/status", protect, requireSaleAccess, async (req, res) => {
  try {
    const { status, finalNegotiatedPrice } = req.body;
    
    if (!["Available", "New", "Sold Out"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const sale = req.sale;

    sale.status = status;
    
    if (finalNegotiatedPrice !== undefined && (!Number.isFinite(Number(finalNegotiatedPrice)) || Number(finalNegotiatedPrice) < 0)) return res.status(400).json({ message: "Invalid agreed sale price" });

    // Record the agreed price without any platform fee.
    if (status === 'Sold Out' && finalNegotiatedPrice !== undefined) {
      sale.finalNegotiatedPrice = finalNegotiatedPrice;
    }

    const updatedSale = await sale.save();
    
    res.json(updatedSale);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

/**
 * @route   DELETE /api/sales/vehicles/:id
 * @desc    Delete a vehicle sale listing
 * @access  Private (listing owner or authorized staff)
 */
router.delete("/vehicles/:id", protect, requireSaleAccess, async (req, res) => {
  try {
    const sale = req.sale;
    const imagePublicIds = extractPublicIdsFromImages(sale?.images);

    await VehicleSale.findByIdAndDelete(req.params.id);
    await deleteCloudinaryImages(imagePublicIds);
    res.json({ message: "Sale listing deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;


