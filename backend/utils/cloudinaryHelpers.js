// backend/utils/cloudinaryHelpers.js
import cloudinary from "./cloudinary.js";

/**
 * Deletes multiple images from Cloudinary by their public_ids.
 * Uses Promise.allSettled so individual failures never block cleanup.
 * Always logs errors for observability.
 *
 * @param {string[]} publicIds  Array of Cloudinary public_ids to destroy
 * @returns {Promise<{ deleted: string[], failed: string[] }>}
 */
export const deleteCloudinaryImages = async (publicIds = []) => {
  const deleted = [];
  const failed = [];

  if (!publicIds || publicIds.length === 0) return { deleted, failed };

  await Promise.allSettled(
    publicIds.map(async (publicId) => {
      try {
        await cloudinary.uploader.destroy(publicId);
        deleted.push(publicId);
      } catch (err) {
        console.error(`[Cloudinary] Failed to delete image "${publicId}":`, err?.message || err);
        failed.push(publicId);
      }
    })
  );

  if (failed.length > 0) {
    console.warn(
      `[Cloudinary] Cleanup warning: ${failed.length} image(s) could not be deleted:`,
      failed
    );
  }

  return { deleted, failed };
};

/**
 * Extracts public_ids from an array of multer-cloudinary file objects.
 * Our Cloudinary storage adapter stores the Cloudinary public_id in `file.filename`.
 *
 * @param {Express.Multer.File[]} files
 * @returns {string[]}
 */
export const extractPublicIds = (files = []) =>
  (files || []).map((f) => f.filename).filter(Boolean);

/**
 * Extracts a Cloudinary public_id from a stored Cloudinary delivery URL.
 * Returns null for non-Cloudinary URLs.
 *
 * @param {string} url
 * @returns {string | null}
 */
export const extractPublicIdFromUrl = (url) => {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com")) return null;
  const cleanUrl = url.split("?")[0].split("#")[0];
  const uploadMarker = "/upload/";
  const uploadIdx = cleanUrl.indexOf(uploadMarker);
  if (uploadIdx === -1) return null;

  const segments = cleanUrl.slice(uploadIdx + uploadMarker.length).split("/").filter(Boolean);
  let i = 0;
  while (i < segments.length - 1) {
    const seg = segments[i];
    if (/^v\d+$/.test(seg)) {
      i++;
      break;
    }
    if (seg.includes(",") || /^(c|w|h|q|f|g|ar|dpr|e|l|o|r|t|bo|co)_/.test(seg)) {
      i++;
      continue;
    }
    break;
  }

  const publicIdWithExt = segments.slice(i).join("/");
  if (!publicIdWithExt) return null;
  return decodeURIComponent(publicIdWithExt.replace(/\.[a-z0-9]{2,5}$/i, ""));
};

/**
 * Extracts unique Cloudinary public_ids from an array of photo objects or URL strings.
 *
 * @param {Array<string | { public_id?: string, url?: string }>} images
 * @returns {string[]}
 */
export const extractPublicIdsFromImages = (images = []) => {
  const ids = [];
  for (const img of images || []) {
    if (!img) continue;
    if (typeof img === "object" && img.public_id) {
      ids.push(img.public_id);
    } else if (typeof img === "object" && img.url) {
      const id = extractPublicIdFromUrl(img.url);
      if (id) ids.push(id);
    } else if (typeof img === "string") {
      const id = extractPublicIdFromUrl(img);
      if (id) ids.push(id);
    }
  }
  return [...new Set(ids)];
};
