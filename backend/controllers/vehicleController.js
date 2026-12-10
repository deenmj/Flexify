// backend/controllers/vehicleController.js
import mongoose from "mongoose";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/booking.js";
import Blackout from "../models/Blackout.js";
import User from "../models/User.js";
import Staff from "../models/Staff.js";
import VehicleMake from "../models/VehicleMake.js";
import VehicleModel from "../models/VehicleModel.js";
import ContactEvent from "../models/ContactEvent.js";
import { sendSubadminAlert } from "../utils/notifier.js";
import cloudinary from "../utils/cloudinary.js";
import { deleteCloudinaryImages, extractPublicIds, extractPublicIdsFromImages } from "../utils/cloudinaryHelpers.js";
import ContactClick from "../models/ContactClick.js";


/**
 * Owner creates a vehicle listing.
 * Vehicle moderation is managed separately from account authentication.
 */
export const createVehicle = async (req, res) => {
  try {
    const owner = req.user;
    const {
      title, make, model, year, pricePerDay, transmission, fuelType,
      seats, description, lat, lng, address, serviceType,
      engineCapacity, fuelConsumption, features, province, district, city,
      pricePerWeek, pricePerMonth, kmLimitPerDay, extraKmPrice,
      driverOption, driverPricePerDay, mobileNumber, contactMethod, weddingHiresSpecial
    } = req.body;

    // First rental listing promotes the account to owner; publishing has no plan gate.
    if (owner.role === "user") {
      await User.findByIdAndUpdate(owner._id, { role: "owner" });
      owner.role = "owner";
    }

    if (!title || !make || !model || !pricePerDay || !mobileNumber) {
      return res.status(400).json({ message: "Missing required fields: Title, Make, Model, Price Per Day, and Mobile Number are compulsory." });
    }

    // ── Step 1: Collect uploaded photos (images are already in Cloudinary at this point) ──
    // We track their public_ids so we can roll back if vehicle creation fails.
    const uploadedPublicIds = extractPublicIds(req.files);
    const photos = [];
    if (req.files) {
      req.files.forEach((f) => photos.push({
        url: f.path, // multer-storage-cloudinary provides the secure_url in f.path
        public_id: f.filename
      }));
    }

    // All owner listings are set to 'active' immediately as per user request
    // Listing verification is moved to the booking approval stage
    let vehicleStatus = "active";

    // Normalization & Dynamic Creation
    const isObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

    // Helper to find or create approved/pending make/model
    const getNormalizedMake = async (name) => {
      const normalized = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      let m = await VehicleMake.findOne({ name: new RegExp(`^${name}$`, "i") });
      if (!m) {
        m = await VehicleMake.create({ name: normalized, approved: false, createdBy: owner._id });
      }
      return m;
    };

    const getNormalizedModel = async (makeObjId, name) => {
      const normalized = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      let m = await VehicleModel.findOne({ make: makeObjId, name: new RegExp(`^${name}$`, "i") });
      if (!m) {
        m = await VehicleModel.create({ make: makeObjId, name: normalized, approved: false, createdBy: owner._id });
      }
      return m;
    };

    let finalMakeName = make;
    let finalModelName = model;

    // Resolve make first (needed for model lookup)
    let resolvedMakeObj = null;
    if (!isObjectId(make)) {
      resolvedMakeObj = await getNormalizedMake(make);
      finalMakeName = resolvedMakeObj.name;
    } else {
      const m = await VehicleMake.findById(make);
      if (m) {
        finalMakeName = m.name;
        resolvedMakeObj = m;
      }
    }

    // Resolve model (uses resolved make)
    if (!isObjectId(model)) {
      if (resolvedMakeObj) {
        const modelObj = await getNormalizedModel(resolvedMakeObj._id, model);
        finalModelName = modelObj.name;
      }
    } else {
      const m = await VehicleModel.findById(model);
      if (m) finalModelName = m.name;
    }

    const staffRoles = ["superadmin", "admin", "staff", "manager", "supervisor"];
    const isOwnerStaff = staffRoles.includes(owner.role);

    // ── Step 2: Attempt to create the vehicle document ──
    // If this fails for any reason (validation, DB error, crash), clean up the
    // already-uploaded Cloudinary images to prevent orphaned assets.
    let vehicle;
    try {
      vehicle = await Vehicle.create({
        owner: owner._id,
        ownerModel: isOwnerStaff ? "Staff" : "User",
        title,
        make: finalMakeName,
        model: finalModelName,
        year: parseInt(year),
        photos,
        location: {
          type: "Point",
          // Default to Sri Lanka center (7.8731, 80.7718) instead of [0, 0] (Atlantic Ocean)
          // so vehicles are at least visible in island-wide searches if geocoding fails
          coordinates: [
            parseFloat(lng) || 80.7718,
            parseFloat(lat) || 7.8731
          ],
          address: address || "",
        },
        pricePerDay: parseFloat(pricePerDay),
        pricePerWeek: pricePerWeek ? parseFloat(pricePerWeek) : null,
        pricePerMonth: pricePerMonth ? parseFloat(pricePerMonth) : null,
        kmLimitPerDay: kmLimitPerDay ? parseInt(kmLimitPerDay) : null,
        extraKmPrice: extraKmPrice ? parseFloat(extraKmPrice) : null,
        transmission,
        fuelType,
        seats: parseInt(seats),
        description,
        serviceType: serviceType ? (Array.isArray(serviceType) ? serviceType : [serviceType]) : [],
        status: vehicleStatus,
        isActive: true,
        
        // New fields
        engineCapacity,
        fuelConsumption,
        features: features ? (typeof features === 'string' ? JSON.parse(features) : features) : [],
        province,
        district,
        city,
        driverOption: driverOption || "self-drive",
        driverPricePerDay: driverPricePerDay ? parseFloat(driverPricePerDay) : 0,
        mobileNumber: mobileNumber || null,
        contactMethod: contactMethod || "both",
        weddingHiresSpecial: weddingHiresSpecial === "true" || weddingHiresSpecial === true,
      });
    } catch (dbErr) {
      // ── Rollback: delete just-uploaded Cloudinary images ──
      if (uploadedPublicIds.length > 0) {
        console.warn(`[createVehicle] DB save failed — rolling back ${uploadedPublicIds.length} Cloudinary image(s).`);
        await deleteCloudinaryImages(uploadedPublicIds);
      }
      throw dbErr; // re-throw so the outer catch returns the error to the client
    }

    res.status(201).json(vehicle);
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Owner updates their vehicle
 */
export const updateVehicle = async (req, res) => {
  try {
    const vehicle = req.vehicle;

    // Moderation Override Logic
    const isOwner = Boolean(vehicle.owner && req.user?._id && vehicle.owner.toString() === req.user._id.toString());
    const isMasterAdmin = ["admin", "superadmin", "subadmin"].includes(req.user?.role);

    if (!isOwner && !isMasterAdmin) {
      return res.status(403).json({ message: "Forbidden: You do not have permission to edit this listing. Staff cannot edit other's listings." });
    }

    const { 
      title, make, model, year, pricePerDay, transmission, fuelType, seats, description, 
      lat, lng, address, serviceType, engineCapacity, fuelConsumption, features, province, district, city,
      pricePerWeek, pricePerMonth, kmLimitPerDay, extraKmPrice,
      driverOption, driverPricePerDay, mobileNumber, contactMethod, weddingHiresSpecial, isActive
    } = req.body;

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (make !== undefined) updates.make = make;
    if (model !== undefined) updates.model = model;
    if (year !== undefined && year !== "") updates.year = parseInt(year);
    if (pricePerDay !== undefined && pricePerDay !== "") updates.pricePerDay = parseFloat(pricePerDay);
    if (transmission !== undefined) updates.transmission = transmission;
    if (fuelType !== undefined) updates.fuelType = fuelType;
    if (seats !== undefined && seats !== "") updates.seats = parseInt(seats);
    if (description !== undefined) updates.description = description;

    if (engineCapacity !== undefined) updates.engineCapacity = engineCapacity || null;
    if (fuelConsumption !== undefined) updates.fuelConsumption = fuelConsumption || null;
    if (province !== undefined) updates.province = province || null;
    if (district !== undefined) updates.district = district || null;
    if (city !== undefined) updates.city = city || null;

    // Safely parse optional numbers - avoid Mongoose cast errors with empty strings ""
    if (pricePerWeek !== undefined) updates.pricePerWeek = (pricePerWeek !== undefined && pricePerWeek !== "" && pricePerWeek !== null) ? parseFloat(pricePerWeek) : null;
    if (pricePerMonth !== undefined) updates.pricePerMonth = (pricePerMonth !== undefined && pricePerMonth !== "" && pricePerMonth !== null) ? parseFloat(pricePerMonth) : null;
    if (kmLimitPerDay !== undefined) updates.kmLimitPerDay = (kmLimitPerDay !== undefined && kmLimitPerDay !== "" && kmLimitPerDay !== null) ? parseInt(kmLimitPerDay) : null;
    if (extraKmPrice !== undefined) updates.extraKmPrice = (extraKmPrice !== undefined && extraKmPrice !== "" && extraKmPrice !== null) ? parseFloat(extraKmPrice) : null;

    if (driverOption !== undefined) updates.driverOption = driverOption;
    if (driverPricePerDay !== undefined) updates.driverPricePerDay = (driverPricePerDay !== undefined && driverPricePerDay !== "" && driverPricePerDay !== null) ? parseFloat(driverPricePerDay) : 0;

    // Mobile number handling: don't wipe out existing number with null if not provided
    if (mobileNumber !== undefined && mobileNumber !== null && String(mobileNumber).trim() !== "") {
      updates.mobileNumber = String(mobileNumber).trim();
    } else if (isOwner && !vehicle.mobileNumber) {
      return res.status(400).json({ message: "Mobile number is compulsory for vehicle updates." });
    }

    if (contactMethod !== undefined) updates.contactMethod = contactMethod;
    if (weddingHiresSpecial !== undefined) updates.weddingHiresSpecial = (weddingHiresSpecial === "true" || weddingHiresSpecial === true);

    if (serviceType !== undefined) {
      updates.serviceType = Array.isArray(serviceType) ? serviceType : (serviceType ? [serviceType] : []);
    }

    if (isActive !== undefined) {
      updates.isActive = (isActive === "true" || isActive === true);
    }

    if (features !== undefined) {
      try {
        updates.features = typeof features === 'string' ? JSON.parse(features) : features;
      } catch (e) {
        updates.features = Array.isArray(features) ? features : [];
      }
    }

    if (lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng))) {
      updates.location = {
        type: "Point",
        coordinates: [parseFloat(lng), parseFloat(lat)],
        address: address || vehicle.location?.address || "",
      };
    } else if (address && vehicle.location) {
      updates.location = {
        ...vehicle.location,
        address
      };
    }

    let finalPhotos = [...(vehicle.photos || [])];
    if (req.body.existingPhotos !== undefined) {
      try {
        const supplied = typeof req.body.existingPhotos === "string" ? JSON.parse(req.body.existingPhotos) : req.body.existingPhotos;
        if (!Array.isArray(supplied)) throw new Error();
        finalPhotos = supplied.map(photo => {
          const current = (vehicle.photos || []).find(item => item.public_id === photo?.public_id && item.url === photo?.url);
          if (!current) throw new Error();
          return current;
        });
      } catch {
        return res.status(400).json({ message: "Retained photos must be a valid array of this vehicle\'s photos" });
      }
    }

    // ── Track newly uploaded image public_ids for potential rollback ──
    const newlyUploadedPublicIds = extractPublicIds(req.files);

    if (req.files && req.files.length > 0) {
      const newPhotos = req.files.map((f) => ({
        url: f.path,
        public_id: f.filename
      }));
      finalPhotos = [...finalPhotos, ...newPhotos];
    }
    
    if (finalPhotos.length > 10) return res.status(400).json({ message: "At most 10 photos are allowed" });
    const retainedIds = finalPhotos.map(photo => photo.public_id);
    const removedPhotoIds = req.body.existingPhotos === undefined ? [] : (vehicle.photos || []).filter(photo => !retainedIds.includes(photo.public_id)).map(photo => photo.public_id);

    // Only update the database if existingPhotos was provided or new files were uploaded
    if (req.body.existingPhotos !== undefined || (req.files && req.files.length > 0)) {
       updates.photos = finalPhotos;
    }

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) vehicle[key] = updates[key];
    });

    // ── Attempt DB save; roll back newly uploaded images if it fails ──
    try {
      await vehicle.save();
      await deleteCloudinaryImages(removedPhotoIds);
    } catch (dbErr) {
      if (newlyUploadedPublicIds.length > 0) {
        console.warn(`[updateVehicle] DB save failed — rolling back ${newlyUploadedPublicIds.length} newly uploaded Cloudinary image(s).`);
        await deleteCloudinaryImages(newlyUploadedPublicIds);
      }
      throw dbErr; // re-throw so the outer catch returns the error to the client
    }

    res.json(vehicle);
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Delete vehicle (owner or admin)
 */
export const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    const isOwner = Boolean(vehicle.owner && req.user?._id && vehicle.owner.toString() === req.user._id.toString());
    const isAdmin = ["admin", "superadmin", "subadmin"].includes(req.user?.role);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Cancel all pending or confirmed bookings associated with this vehicle
    await Booking.updateMany(
      { vehicle: vehicle._id, status: { $in: ["PENDING", "CONFIRMED"] } },
      { $set: { status: "CANCELLED", cancellationReason: "Vehicle removed by the owner." } }
    );

    const photoPublicIds = extractPublicIdsFromImages(vehicle.photos);
    await vehicle.deleteOne();
    await deleteCloudinaryImages(photoPublicIds);
    res.json({ message: "Vehicle deleted successfully, and associated active bookings were canceled." });
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Public: list active vehicles
 */
export const listVehicles = async (req, res) => {
  try {
    const { 
      q, transmission, minPrice, maxPrice, seats, vehicleType, 
      lat, lng, radius, sort, province, district, 
      startDate, endDate, driverOption, weddingHiresSpecial,
      page = 1, limit = 48 
    } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    if (!Number.isInteger(pageNum) || pageNum < 1 || !Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) return res.status(400).json({ message: "Invalid rental pagination" });
    if ([minPrice, maxPrice].some(value => value !== undefined && (!Number.isFinite(Number(value)) || Number(value) < 0)) || (minPrice !== undefined && maxPrice !== undefined && Number(minPrice) > Number(maxPrice))) return res.status(400).json({ message: "Invalid rental price range" });
    if (seats !== undefined && (!Number.isInteger(Number(seats)) || Number(seats) < 1)) return res.status(400).json({ message: "Invalid seat count" });
    const hasLat = lat !== undefined && String(lat).trim() !== "";
    const hasLng = lng !== undefined && String(lng).trim() !== "";
    const hasRadius = radius !== undefined && String(radius).trim() !== "";
    if (hasLat !== hasLng) {
      return res.status(400).json({ message: "Invalid location filter" });
    }
    if (hasRadius && (!Number.isFinite(Number(radius)) || Number(radius) <= 0)) {
      return res.status(400).json({ message: "Invalid location filter" });
    }
    if (hasLat && hasLng) {
      const latNum = Number(lat);
      const lngNum = Number(lng);
      const radiusNum = hasRadius ? Number(radius) : 10;
      if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || Math.abs(latNum) > 90 || Math.abs(lngNum) > 180 || !Number.isFinite(radiusNum) || radiusNum <= 0) {
        return res.status(400).json({ message: "Invalid location filter" });
      }
    }
    if ((startDate || endDate) && (!startDate || !endDate || !Number.isFinite(Date.parse(startDate)) || !Number.isFinite(Date.parse(endDate)) || new Date(startDate) > new Date(endDate))) return res.status(400).json({ message: "Invalid rental date range" });
    const skip = (pageNum - 1) * limitNum;

    let filter = {
      status: "active",
      isActive: true,
    };

    if (weddingHiresSpecial === "true" || weddingHiresSpecial === true) {
      filter.weddingHiresSpecial = true;
    }

    const useGeo = hasLat && hasLng;
    const effectiveRadius = hasRadius ? Number(radius) : 10;

    if (q) {
      const search = String(q).replace(/[|\\{}()[\]^$+*?.]/g, "\\$&");
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { make: { $regex: search, $options: "i" } },
        { model: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    if (transmission) filter.transmission = transmission;
    if (seats) filter.seats = { $gte: parseInt(seats) };
    if (minPrice || maxPrice) {
      filter.pricePerDay = {};
      if (minPrice) filter.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) filter.pricePerDay.$lte = parseFloat(maxPrice);
    }

    if (vehicleType) {
      if (vehicleType.includes(',')) {
        filter.serviceType = { $in: vehicleType.split(',') };
      } else {
        filter.serviceType = vehicleType;
      }
    }

    if (province) filter.province = province;
    if (district) filter.district = district;

    if (driverOption) {
      if (driverOption === 'with-driver') {
        filter.driverOption = { $in: ['with-driver', 'both'] };
      } else if (driverOption === 'self-drive') {
        filter.driverOption = { $in: ['self-drive', 'both'] };
      }
    }

    // Date Availability Filtering
    if (startDate && endDate) {
      const sDate = new Date(startDate);
      const eDate = new Date(endDate);

      // Find vehicles that ARE booked or blacked out during these dates
      const [bookedVehicleIds, blackoutVehicleIds] = await Promise.all([
        Booking.find({
          status: "CONFIRMED",
          $or: [{ startDate: { $lte: eDate }, endDate: { $gte: sDate } }]
        }).distinct("vehicle"),
        Blackout.find({
          $or: [{ startDate: { $lte: eDate }, endDate: { $gte: sDate } }]
        }).distinct("vehicle")
      ]);

      // Combine and EXCLUDE these IDs from the main filter
      const unavailableIds = [...new Set([...bookedVehicleIds, ...blackoutVehicleIds])];
      if (unavailableIds.length > 0) {
        filter._id = { $nin: unavailableIds };
      }
    }

    let sortCondition = { createdAt: -1 };
    if (sort === "price_low") sortCondition = { pricePerDay: 1 };
    else if (sort === "price_high") sortCondition = { pricePerDay: -1 };
    else if (sort === "popular" || sort === "rating") sortCondition = { timesRented: -1 };

    // Visibility depends on account status, never a paid plan or renewal date.
    const [activeUsers, activeStaff] = await Promise.all([
      User.find({ status: { $nin: ["blocked", "deleted"] } }).distinct("_id"),
      Staff.find({ status: { $nin: ["blocked", "deleted"] } }).distinct("_id"),
    ]);
    filter.owner = { $in: [...activeUsers, ...activeStaff] };

    // Build aggregation pipeline
    // NOTE: $near is NOT supported in aggregation $match stages.
    // Must use $geoNear as the FIRST pipeline stage for geospatial queries.
    const pipeline = [];

    if (useGeo) {
      const radiusInMeters = effectiveRadius * 1000;
      pipeline.push({
        $geoNear: {
          near: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          distanceField: "distance",
          maxDistance: radiusInMeters,
          spherical: true,
          query: filter, // other filters applied here alongside geo
        }
      });
    } else {
      pipeline.push({ $match: filter });
    }

    // Resolve owner details for public rental cards.
    const vehicles = await Vehicle.aggregate([
      ...pipeline,
      {
        $lookup: {
          from: "users",
          localField: "owner",
          foreignField: "_id",
          as: "userInfo"
        }
      },
      {
        $lookup: {
          from: "staffs",
          localField: "owner",
          foreignField: "_id",
          as: "staffInfo"
        }
      },
      {
        $addFields: {
          ownerInfoArr: { $concatArrays: ["$userInfo", "$staffInfo"] }
        }
      },
      { $unwind: "$ownerInfoArr" },
      { $addFields: { ownerInfo: "$ownerInfoArr" } },
      { $sort: sortCondition },
      { $skip: skip },
      { $limit: limitNum },
      {
        $project: {
          _id: 1,
          owner: {
            _id: "$ownerInfo._id",
            name: "$ownerInfo.name",
            email: "$ownerInfo.email",
            profilePic: "$ownerInfo.profilePic",
            
          },
          title: 1,
          make: 1,
          model: 1,
          year: 1,
          photos: 1,
          location: 1,
          pricePerDay: 1,
          pricePerWeek: 1,
          pricePerMonth: 1,
          transmission: 1,
          fuelType: 1,
          seats: 1,
          description: 1,
          serviceType: 1,
          status: 1,
          isActive: 1,
          timesRented: 1,
          averageRating: 1,
          reviewCount: 1,
          engineCapacity: 1,
          fuelConsumption: 1,
          features: 1,
          province: 1,
          district: 1,
          city: 1,
          kmLimitPerDay: 1,
          extraKmPrice: 1,
          driverOption: 1,
          driverPricePerDay: 1,
          mobileNumber: 1,
          contactMethod: 1,
          weddingHiresSpecial: 1,
          callClicks: 1,
          whatsappClicks: 1,
          isFeatured: 1,
          createdAt: 1
        }
      }
    ]);

    // Accurate total count: use geo-aware count when radius search is active
    // (countDocuments ignores the $geoNear distance constraint, inflating the total)
    let totalCount;
    if (useGeo) {
      const countPipeline = [
        {
          $geoNear: {
            near: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
            distanceField: "distance",
            maxDistance: effectiveRadius * 1000,
            spherical: true,
            query: filter,
          }
        },
        { $count: "total" }
      ];
      const countResult = await Vehicle.aggregate(countPipeline);
      totalCount = countResult.length > 0 ? countResult[0].total : 0;
    } else {
      totalCount = await Vehicle.countDocuments(filter);
    }

    res.json({
      vehicles,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: limitNum,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Public: get single vehicle
 */
export const getVehicleById = async (req, res) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id)
      .populate("owner", "name email profilePic phone");
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    // Self-healing migration for orphaned staff vehicles
    if (!vehicle.owner) {
      const rawVehicle = await Vehicle.findById(req.params.id).lean();
      if (rawVehicle && rawVehicle.owner) {
        const staffMember = await Staff.findById(rawVehicle.owner);
        if (staffMember) {
          vehicle.ownerModel = 'Staff';
          await vehicle.save();
          await vehicle.populate("owner", "name email profilePic phone");
        }
      }
    }

    const ownerId = vehicle.owner?._id || vehicle.owner;
    const canManage = req.user && (ownerId?.toString() === req.user._id.toString() || ["admin", "superadmin", "subadmin"].includes(req.user.role));
    if ((!vehicle.isActive || vehicle.status !== "active") && !canManage) return res.status(404).json({ message: "Vehicle not found" });

    // Public listings expose only the listing contact information.
    const vehicleObj = vehicle.toObject();

    res.json(vehicleObj);
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Public: Track contact button clicks (call or whatsapp)
 */
export const trackContactClick = async (req, res) => {
  try {
    const { type } = req.body;
    if (!["call", "whatsapp"].includes(type)) {
      return res.status(400).json({ message: "Invalid contact type" });
    }

    const field = type === "call" ? "callClicks" : "whatsappClicks";
    // Atomic increment on vehicle and create analytics records
    const vehicle = await Vehicle.findOneAndUpdate(
      { _id: req.params.id, status: "active", isActive: true },
      { $inc: { [field]: 1 } },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const hour = now.getHours();

    // Create timestamped click record
    const clickDoc = await ContactClick.create({
      vehicle: vehicle._id,
      type,
      user: req.user?._id || null,
      date: dateStr,
      hour
    });

    // Log a timestamped event for time-series analytics (fire-and-forget)
    ContactEvent.create({
      vehicle: vehicle._id,
      owner: vehicle.owner,
      type,
    }).catch((err) =>
      console.error("[trackContactClick] ContactEvent log failed:", err.message)
    );

    // Notify connected admin dashboards in real time
    try {
      const io = req.app.get("io");
      if (io) {
        io.to("admin_room").emit("new_contact_click", {
          vehicleId: vehicle._id,
          vehicleTitle: `${vehicle.make || ''} ${vehicle.model || ''} ${vehicle.title || ''}`.trim(),
          type,
          date: dateStr,
          hour,
          callClicks: vehicle.callClicks,
          whatsappClicks: vehicle.whatsappClicks,
          createdAt: clickDoc.createdAt
        });
      }
    } catch (sockErr) {
      console.warn("Socket broadcast error in trackContactClick:", sockErr?.message);
    }

    res.json({
      message: "Click tracked successfully",
      callClicks: vehicle.callClicks,
      whatsappClicks: vehicle.whatsappClicks
    });
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Owner: get my vehicles
 */
export const getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id })
      .sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Owner: toggle vehicle active/inactive
 */
export const toggleVehicleStatus = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    if (vehicle.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    vehicle.isActive = !vehicle.isActive;
    await vehicle.save();
    res.json({ message: `Vehicle is now ${vehicle.isActive ? "active" : "inactive"}`, vehicle });
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Public: get booked date ranges for a vehicle (calendar availability)
 * Returns CONFIRMED + PENDING bookings (future only), no user data exposed.
 */
export const getVehicleAvailability = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const bookings = await Booking.find({
      vehicle: req.params.id,
      status: { $in: ["CONFIRMED", "PENDING"] },
      endDate: { $gte: now }, // only future/current bookings
    })
      .select("startDate endDate status")
      .sort({ startDate: 1 })
      .lean();

    const blackouts = await Blackout.find({
      vehicle: req.params.id,
      endDate: { $gte: now },
    })
      .select("startDate endDate")
      .sort({ startDate: 1 })
      .lean();

    const bookedRanges = bookings.map((b) => ({
      start: b.startDate,
      end: b.endDate,
      status: b.status,
    }));

    const blackoutRanges = blackouts.map((b) => ({
      start: b.startDate,
      end: b.endDate,
    }));

    res.json({ bookedRanges, blackoutRanges });
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};


/**
 * GET all approved makes
 */
export const getMakes = async (req, res) => {
  try {
    const makes = await VehicleMake.find({ approved: true }).sort({ name: 1 });
    res.json(makes);
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * GET all approved models for a make
 */
export const getModels = async (req, res) => {
  try {
    const models = await VehicleModel.find({
      make: req.params.makeId,
      approved: true
    }).sort({ name: 1 });
    res.json(models);
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};

/**
 * Public: Get platform-wide statistics for Home/About pages
 */
export const getPublicStats = async (req, res) => {
  try {
    const [totalActiveVehicles, totalOwners, totalUsers, districtsResult] = await Promise.all([
      Vehicle.countDocuments({ status: "active", isActive: true }),
      User.countDocuments({ role: "owner", status: "active" }),
      User.countDocuments({ status: "active" }),
      Vehicle.aggregate([
        { $match: { status: "active", isActive: true } },
        { $group: { _id: "$district" } } // Group by district is faster and more accurate than address
      ])
    ]);

    const totalDistricts = districtsResult.length;

    // Average rating
    const ratingResult = await Vehicle.aggregate([
      { $match: { status: "active", isActive: true, averageRating: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: "$averageRating" } } }
    ]);
    const averageRating = ratingResult.length > 0 ? parseFloat(ratingResult[0].avg.toFixed(1)) : 0;

    res.json({
      totalActiveVehicles,
      totalOwners,
      totalUsers,
      totalDistricts,
      averageRating
    });
  } catch (err) {
    res.status(err.name === "ValidationError" || err.name === "CastError" ? 400 : 500).json({ message: err.message });
  }
};
