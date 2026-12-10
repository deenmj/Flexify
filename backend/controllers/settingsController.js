import Settings from '../models/Settings.js';
import cloudinary from '../utils/cloudinary.js';
import { z } from 'zod';
import { validImageSignature } from '../utils/imageValidation.js';
import { publicContact } from '../utils/contactDetails.js';

// @desc    Get website contact details
// @route   GET /api/settings/contact
// @access  Public
export const getContactDetails = async (req, res) => {
  try {
    let settings = await Settings.findOne({ key: 'contact_info' });
    
    res.json(publicContact(settings?.value));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update website contact details
// @route   PUT /api/settings/contact
// @access  Private/SuperAdmin
export const updateContactDetails = async (req, res) => {
  try {
    const schema = z.object({
      email: z.union([z.literal(''), z.string().trim().max(254).email()]),
      phone: z.string().trim().max(40).refine(value => !value || /^[+()\d .-]{5,40}$/.test(value)),
      address: z.string().trim().max(500), workingHours: z.string().trim().max(254),
    }).strict();
    const parsed = schema.safeParse(req.body);
    
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Only superadmin can update contact details' });
    }

    if (!parsed.success) return res.status(400).json({message:'Enter valid contact details, or leave unavailable fields empty.'});
    let settings = await Settings.findOne({ key: 'contact_info' });
    const newValues = parsed.data;

    if (settings) {
      settings.value = newValues;
      await settings.save();
    } else {
      settings = await Settings.create({
        key: 'contact_info',
        value: newValues
      });
    }

    res.json(settings.value);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// =================== FOUNDERS ===================

// @desc    Get founders list
// @route   GET /api/settings/founders
// @access  Public
export const getFounders = async (req, res) => {
  try {
    const settings = await Settings.findOne({ key: 'founders' });
    res.json(settings ? settings.value : []);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update founders (add/edit all founders at once)
// @route   PUT /api/settings/founders
// @access  Private/SuperAdmin
export const updateFounders = async (req, res) => {
  try {
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Only superadmin can update founders' });
    }

    // Parse founders data from request body
    let foundersData;
    try {
      foundersData = JSON.parse(req.body.founders || '[]');
    } catch {
      return res.status(400).json({ message: 'Invalid founders data' });
    }

    if (!Array.isArray(foundersData) || foundersData.length > 10) {
      return res.status(400).json({ message: 'Provide at most 10 founders' });
    }
    if ((req.files || []).some(file => !validImageSignature(file.buffer, file.mimetype) || !/^image_[0-9]+$/.test(file.fieldname))) {
      return res.status(400).json({ message: 'Upload valid JPEG, PNG or WebP images' });
    }

    // Helper: upload a buffer to Cloudinary and return the secure URL
    const uploadToCloudinary = (buffer, mimeType) =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'flexify/founders',
            resource_type: 'image',
            allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
            transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face', quality: 'auto', fetch_format: 'auto' }],
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result.secure_url);
          }
        );
        stream.end(buffer);
      });

    // Map uploaded files (memory buffers) to their respective founder entries
    const files = req.files || [];
    const founders = await Promise.all(
      foundersData.map(async (founder, index) => {
        const file = files.find(f => f.fieldname === `image_${index}`);
        let imageUrl = founder.image || '';

        if (file && file.buffer) {
          try {
            imageUrl = await uploadToCloudinary(file.buffer, file.mimetype);
          } catch (uploadErr) {
            console.error(`[Founders] Cloudinary upload failed for index ${index}:`, uploadErr.message);
            // Keep existing image on upload failure — do NOT wipe it
            imageUrl = founder.image || '';
          }
        }

        return {
          name: founder.name || '',
          role: founder.role || '',
          description: founder.description || '',
          image: imageUrl,
        };
      })
    );

    let settings = await Settings.findOne({ key: 'founders' });

    if (settings) {
      settings.value = founders;
      settings.markModified('value');
      await settings.save();
    } else {
      settings = await Settings.create({
        key: 'founders',
        value: founders,
      });
    }

    res.json(settings.value);
  } catch (error) {
    console.error('Update founders error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// @desc    Delete a specific founder by index
// @route   DELETE /api/settings/founders/:index
// @access  Private/SuperAdmin
export const deleteFounder = async (req, res) => {
  try {
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Only superadmin can delete founders' });
    }

    const founderIndex = parseInt(req.params.index, 10);
    const settings = await Settings.findOne({ key: 'founders' });

    if (!settings || !Array.isArray(settings.value)) {
      return res.status(404).json({ message: 'No founders found' });
    }

    if (founderIndex < 0 || founderIndex >= settings.value.length) {
      return res.status(400).json({ message: 'Invalid founder index' });
    }

    // Delete image from Cloudinary if it's a Cloudinary URL
    const removed = settings.value[founderIndex];
    if (removed?.image && removed.image.includes('cloudinary.com')) {
      try {
        // Extract the public_id from the Cloudinary URL
        // URL format: https://res.cloudinary.com/<cloud>/image/upload/<transforms>/flexify/founders/<id>
        const urlParts = removed.image.split('/');
        const publicIdWithExt = urlParts.slice(urlParts.indexOf('upload') + 1).join('/');
        const publicId = publicIdWithExt.replace(/\.[^/.]+$/, ''); // strip file extension
        await cloudinary.uploader.destroy(publicId);
      } catch (cleanupErr) {
        console.warn('Cloudinary cleanup warning:', cleanupErr.message);
      }
    }

    settings.value.splice(founderIndex, 1);
    settings.markModified('value');
    await settings.save();

    res.json(settings.value);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// =================== MAINTENANCE MODE ===================

// @desc    Get maintenance mode status
// @route   GET /api/settings/maintenance
// @access  Public
export const getMaintenanceMode = async (req, res) => {
  try {
    const settings = await Settings.findOne({ key: 'isMaintenanceMode' });
    if (!settings) {
      return res.json({ isMaintenanceMode: false });
    }
    
    // Support backward compatibility if it's stored as a boolean
    if (typeof settings.value === 'boolean') {
      return res.json({ isMaintenanceMode: settings.value });
    }
    
    // Return full object
    res.json(settings.value);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Toggle maintenance mode
// @route   PUT /api/settings/maintenance
// @access  Private/Admin
export const toggleMaintenanceMode = async (req, res) => {
  try {
    const { isMaintenanceMode, maintenanceTitle, maintenanceMessage, estimatedTime, progressStatus } = req.body;
    
    if (!['admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only admins can toggle maintenance mode' });
    }

    const payload = {
      isMaintenanceMode: Boolean(isMaintenanceMode),
      maintenanceTitle: maintenanceTitle || 'System Upgrade',
      maintenanceMessage: maintenanceMessage || 'We are performing scheduled maintenance to bring you an even better, faster, and more secure Rentify experience. We\'ll be back shortly!',
      estimatedTime: estimatedTime || '~ 15 Minutes',
      progressStatus: progressStatus || 'Upgrading Database...'
    };

    let settings = await Settings.findOne({ key: 'isMaintenanceMode' });
    
    if (settings) {
      settings.value = payload;
      await settings.save();
    } else {
      settings = await Settings.create({
        key: 'isMaintenanceMode',
        value: payload
      });
    }

    res.json(settings.value);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
