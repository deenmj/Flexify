import mongoose from "mongoose";

const vehicleSaleSchema = new mongoose.Schema(
  {
    // Identity & Specs
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true, min: 1886, max: new Date().getFullYear() + 1 },
    registrationNumber: { type: String },
    vin: { type: String },
    mileage: { type: Number, required: true, min: 0 },
    fuelType: { type: String, required: true },
    transmission: { type: String, required: true },
    condition: { type: String, enum: ["New", "Used", "Reconditioned"], required: true },
    category: { type: [String], default: [] },

    // Sale prices
    askingPrice: { type: Number, required: true, min: 0 },
    isNegotiable: { type: Boolean, default: false },
    finalNegotiatedPrice: { type: Number, min: 0 },

    // Content
    title: { type: String, required: true },
    description: { type: String },
    images: { type: [String], default: [] }, // Array of URLs
    seoTags: { type: [String], default: [] },
    contactNumber: { type: String },
    contactPreference: { type: String, enum: ['whatsapp', 'call', 'both'], default: 'whatsapp' },
    
    // Location
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
      address: { type: String }
    },

    // Listing source: 'staff' = listed by Rentify staff, 'user' = listed by approved user
    listingType: { type: String, enum: ['staff', 'user'], default: 'staff' },
    // Public display name for user-listed vehicles (replaces 'Rentify Verified Sales')
    sellerDisplayName: { type: String },

    // Internal Tracking
    listedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff" },
    dateListed: { type: Date, default: Date.now },
    assignedStaff: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "Staff" },
      name: { type: String },
      email: { type: String },
      phone: { type: String }
    },
    originalOwnerDetails: {
      name: { type: String },
      phone: { type: String },
      email: { type: String },
    },
    status: {
      type: String,
      enum: ["Available", "New", "Sold Out"],
      default: "Available",
    },
  },
  { timestamps: true }
);

// Indexes for common queries
vehicleSaleSchema.index({ status: 1, createdAt: -1 });
vehicleSaleSchema.index({ listedBy: 1 });
vehicleSaleSchema.index({ location: "2dsphere" });
vehicleSaleSchema.index(
  { title: "text", make: "text", model: "text" },
  { name: "VehicleSaleSearchIndex" }
);

// Drop historical fields when hydrating legacy listings; keep current sale data.
const saleFields = new Set(Object.keys(vehicleSaleSchema.paths).map((field) => field.split(".")[0]));
const saleTransform = (_document, result) => Object.fromEntries(Object.entries(result).filter(([field]) => saleFields.has(field)));
vehicleSaleSchema.set("toJSON", { transform: saleTransform });
vehicleSaleSchema.set("toObject", { transform: saleTransform });

const VehicleSale = mongoose.model("VehicleSale", vehicleSaleSchema);
export default VehicleSale;
