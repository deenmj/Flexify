# Phase 8 — preserve and verify vehicle buy/sell

Completed: 2026-12-10.

- /buy, /buy/:id, VehicleSalesGallery, VehicleSaleDetails, AddVehicleSale,
  VehicleSale, sales routes and navigation are retained.
- Fixed seller dashboards that only fetched sales for rental owners. Signed-in
  sellers now load their sale listings; staff personal dashboards filter their own
  listings. Corrected sale-card photos to read images, not rental photos.
- Added a confirmed sale-delete action beside existing edit controls. Existing
  staff sale editing, copying, sold-status management and access requests remain.
- Editing without image fields now preserves existing photos. Retained-image
  lists must be valid string arrays belonging to the listing, with at most ten
  combined images. Malformed arrays return 400 rather than clearing photos/500.
- Authorization now runs before sale-edit uploads; ID errors return 400, missing
  records return 404, and unrelated users cannot edit/status/delete listings.
- Regular users cannot impersonate staff listings via listingType. Added numeric
  schema bounds and price-filter validation; literal search safely handles regex
  punctuation. Kept all actual asking/agreed-price and contact preferences.
- Removed fake fallback phone numbers. Seller contact links only use supplied
  valid numbers; Sri Lankan local-format mobiles normalize for WhatsApp/calling.
- Added missing sales-access types and removed the duplicate User.verified type.

## Verification

The 24 isolated API/model/helper tests cover seller create/edit/status/delete,
anonymous/other-user rejection, own-list access, private public projections,
literal search/price filters, invalid/missing IDs, preserved images, malformed or
foreign images, authorization before upload, and normalized/missing contact links.
Production frontend build, backend syntax and diff checks run before delivery.

The tests use model doubles and a local HTTP server; they do not perform live
MongoDB writes, Cloudinary uploads or buyer/seller calls. Full browser/mobile/live
service regression remains in Phase 26. Existing unrelated TypeScript issues are
still recorded; production build alone does not establish a clean type check.
