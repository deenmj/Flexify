import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import VehicleSale from '../models/VehicleSale.js';
import Vehicle from '../models/Vehicle.js';
import VehicleMake from '../models/VehicleMake.js';
import VehicleModel from '../models/VehicleModel.js';
import vehicleRoutes from '../routes/vehicleRoutes.js';
import adminRoutes from '../routes/adminRoutes.js';
import subadminRoutes from '../routes/subadminRoutes.js';
import salesRoutes from '../routes/salesRoutes.js';
import superAdminRoutes from '../routes/superAdminRoutes.js';
import { publicAccount } from '../utils/publicAccount.js';
import * as imageStorage from '../utils/cloudinary.js';
import { getContactLinks } from '../../flexify-app/src/utils/contactLinks.mjs';
import Booking from '../models/booking.js';
import Blackout from '../models/Blackout.js';
import ContactClick from '../models/ContactClick.js';
import ContactEvent from '../models/ContactEvent.js';
import Feedback from '../models/Feedback.js';
import AuditLog from '../models/AuditLog.js';
import Settings from '../models/Settings.js';
import feedbackRoutes from '../routes/feedbackRoutes.js';
import settingsRoutes from '../routes/settingsRoutes.js';
import { maintenanceGuard } from '../middleware/maintenanceGuard.js';
import { logAdminAction } from '../utils/auditLogger.js';

// Route tests use model doubles. Never import server.js or connect to a database.
process.env.JWT_SECRET = 'isolated-marketplace-test-secret';
mongoose.set('bufferCommands', false);
const userId = new mongoose.Types.ObjectId();
const otherId = new mongoose.Types.ObjectId();
const saleId = new mongoose.Types.ObjectId();
const user = { _id: userId, name: 'Seller', email: 'seller@example.test', phone: '0770000000', role: 'user', status: 'active' };
const token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET);
const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const query = (value) => ({ select() { return this; }, sort() { return Promise.resolve(value); }, then(resolve, reject) { return Promise.resolve(value).then(resolve, reject); } });
let server;
let base;
before(async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/admin', adminRoutes);
  app.use('/api/subadmin', subadminRoutes);
  app.use('/api/sales', salesRoutes);
  app.use('/api/vehicles', vehicleRoutes);
  app.use('/api/superadmin', superAdminRoutes);
  app.use('/api/feedback', feedbackRoutes);
  app.use('/api/settings', settingsRoutes);
  app.get('/maintenance-probe', maintenanceGuard, (_req, res) => res.sendStatus(200));
  app.use((_req, res) => res.sendStatus(404));
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
function authenticate(t, role = 'user', extra = {}) {
  t.mock.method(User, 'findById', () => query({ ...user, role, ...extra }));
  t.mock.method(Staff, 'findById', () => query(null));
  t.mock.method(Staff, 'findOne', () => query(null));
}

test('removed identity endpoints return 404 even to an authenticated administrator', async t => {
  authenticate(t, 'superadmin');
  for (const [method, path] of [['GET', '/api/admin/users/123/kyc'], ['DELETE', '/api/admin/users/123/kyc'], ['GET', '/api/subadmin/pending-users'], ['PATCH', '/api/subadmin/approve-user/123'], ['PATCH', '/api/subadmin/reject-user/123']]) {
    const response = await fetch(base + path, { method, headers: auth });
    assert.equal(response.status, 404, `${method} ${path}`);
  }
});

test('current account output excludes historical documents and auth secrets', () => {
  const raw = { ...user, password: 'secret', otpCode: '1234', documents: { license: 'private' }, isKycVerified: true, ownerType: 'VERIFIED', verificationStatus: 'approved' };
  const safe = publicAccount(raw);
  assert.equal(safe.name, 'Seller');
  for (const key of ['password', 'otpCode', 'documents', 'isKycVerified', 'ownerType', 'verificationStatus']) assert.equal(Object.hasOwn(safe, key), false);
  const hydrated = User.hydrate(raw).toJSON();
  assert.equal(Object.hasOwn(hydrated, 'documents'), false);
  assert.equal(Object.hasOwn(hydrated, 'isKycVerified'), false);
  assert.equal(User.schema.path('verified') !== undefined, true, 'email verification stays');
  assert.equal(User.schema.path('rentWishlist') !== undefined, true);
  assert.equal(User.schema.path('saleWishlist') !== undefined, true);
});

test('sales-approved seller can create a sale without identity verification, while unapproved users are rejected', async t => {
  authenticate(t, 'user', { hasSalesAccess: false });
  const denied = await fetch(base + '/api/sales/vehicles', { method: 'POST', headers: auth, body: JSON.stringify({ make: 'Toyota', model: 'Aqua', year: 2020, mileage: 10000, fuelType: 'Hybrid', transmission: 'Automatic', condition: 'Used', askingPrice: 4000000, title: 'Denied sale', contactNumber: '0770000000' }) });
  assert.equal(denied.status, 403);

  authenticate(t, 'user', { hasSalesAccess: true });
  t.mock.method(VehicleSale.prototype, 'save', async function () { await this.validate(); return this; });
  const response = await fetch(base + '/api/sales/vehicles', { method: 'POST', headers: auth, body: JSON.stringify({ make: 'Toyota', model: 'Aqua', year: 2020, mileage: 10000, fuelType: 'Hybrid', transmission: 'Automatic', condition: 'Used', askingPrice: 4000000, title: 'Test sale', contactNumber: '0770000000' }) });
  assert.equal(response.status, 201);
  const sale = await response.json();
  assert.equal(sale.listedBy, userId.toString());
  assert.equal(sale.listingType, 'user');
});

test('sale ownership still blocks another user from editing, changing status or deleting', async t => {
  authenticate(t);
  t.mock.method(VehicleSale, 'findById', async () => ({ _id: saleId, listedBy: otherId }));
  for (const [method, suffix] of [['PUT', ''], ['PUT', '/status'], ['DELETE', '']]) {
    const response = await fetch(base + `/api/sales/vehicles/${saleId}${suffix}`, { method, headers: auth, ...(method === 'PUT' ? { body: JSON.stringify({ status: 'Sold Out' }) } : {}) });
    assert.equal(response.status, 403);
  }
});

test('anonymous sale creation is still rejected', async () => {
  const response = await fetch(base + '/api/sales/vehicles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(response.status, 401);
});

test('seller can update, mark sold and delete their own listing', async t => {
  authenticate(t);
  const sale = { _id: saleId, listedBy: userId, images: [], save: async function () { return this; } };
  t.mock.method(VehicleSale, 'findById', async () => sale);
  t.mock.method(VehicleSale, 'findByIdAndDelete', async () => sale);
  const edit = await fetch(base + `/api/sales/vehicles/${saleId}`, { method: 'PUT', headers: auth, body: JSON.stringify({ title: 'Updated sale', existingImages: '[]' }) });
  assert.equal(edit.status, 200);
  assert.equal((await edit.json()).title, 'Updated sale');
  const status = await fetch(base + `/api/sales/vehicles/${saleId}/status`, { method: 'PUT', headers: auth, body: JSON.stringify({ status: 'Sold Out', finalNegotiatedPrice: 3900000 }) });
  assert.equal(status.status, 200);
  const deletion = await fetch(base + `/api/sales/vehicles/${saleId}`, { method: 'DELETE', headers: auth });
  assert.equal(deletion.status, 200);
});

test('removed plan update endpoint returns 404 to an administrator', async t => {
  authenticate(t, 'superadmin');
  const response = await fetch(base + `/api/admin/users/${otherId}/subscription`, { method: 'PATCH', headers: auth, body: JSON.stringify({ tier: 'PRO' }) });
  assert.equal(response.status, 404);
});

test('expired legacy plan cannot block rental publication or change owner rental prices', async t => {
  authenticate(t, 'owner', { subscription: { tier: 'PRO', status: 'expired', endDate: '2000-01-01', gracePeriodEnd: '2000-01-02' } });
  t.mock.method(VehicleMake, 'findOne', async () => ({ _id: new mongoose.Types.ObjectId(), name: 'Toyota' }));
  t.mock.method(VehicleModel, 'findOne', async () => ({ name: 'Aqua' }));
  t.mock.method(Vehicle, 'create', async data => { const rental = new Vehicle(data); await rental.validate(); return rental; });
  const response = await fetch(base + '/api/vehicles', { method: 'POST', headers: auth, body: JSON.stringify({ title: 'Free rental listing', make: 'Toyota', model: 'Aqua', year: 2020, pricePerDay: 8000, pricePerWeek: 50000, pricePerMonth: 190000, driverOption: 'both', driverPricePerDay: 2000, extraKmPrice: 75, kmLimitPerDay: 100, transmission: 'Automatic', fuelType: 'Hybrid', seats: 5, mobileNumber: '0770000000' }) });
  assert.equal(response.status, 201);
  const rental = await response.json();
  assert.equal(rental.status, 'active');
  for (const [field, expected] of Object.entries({ pricePerDay: 8000, pricePerWeek: 50000, pricePerMonth: 190000, driverPricePerDay: 2000, extraKmPrice: 75 })) assert.equal(rental[field], expected);
});

test('public rental search uses account status rather than historical plan fields', async t => {
  const accountFilters = [];
  t.mock.method(User, 'find', filter => { accountFilters.push(filter); return { distinct: async () => [userId] }; });
  t.mock.method(Staff, 'find', filter => { accountFilters.push(filter); return { distinct: async () => [] }; });
  const rental = { _id: saleId, title: 'Rental', pricePerDay: 8000 };
  t.mock.method(Vehicle, 'aggregate', async pipeline => {
    assert.equal(JSON.stringify(pipeline).includes('subscription'), false);
    assert.equal(pipeline[0].$match.status, 'active');
    assert.equal(pipeline[0].$match.district, 'Colombo');
    assert.equal(pipeline[0].$match.pricePerDay.$gte, 7000);
    return [rental];
  });
  t.mock.method(Vehicle, 'countDocuments', async () => 1);
  const response = await fetch(base + '/api/vehicles?district=Colombo&minPrice=7000');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).vehicles.length, 1);
  assert.equal(accountFilters.length, 2);
  for (const filter of accountFilters) assert.deepEqual(filter.status, { $nin: ['blocked', 'deleted'] });
});

test('historical sale commissions are excluded while asking and agreed prices remain', () => {
  const sale = VehicleSale.hydrate({ _id: saleId, make: 'Toyota', title: 'Sale', askingPrice: 4000000, finalNegotiatedPrice: 3900000, commissionRate: 15, profitEarned: 585000, originalOwnerDetails: { name: 'Owner' } });
  const data = sale.toJSON();
  assert.equal(Object.hasOwn(data, 'commissionRate'), false);
  assert.equal(Object.hasOwn(data, 'profitEarned'), false);
  assert.equal(data.askingPrice, 4000000);
  assert.equal(data.finalNegotiatedPrice, 3900000);
  assert.equal(data.originalOwnerDetails.name, 'Owner', 'private staff owner-management data remains available');
  assert.equal(VehicleSale.schema.path('commissionRate'), undefined);
});

test('marking a sale sold records the agreed price without calculating platform profit', async t => {
  authenticate(t);
  const sale = { _id: saleId, listedBy: userId, commissionRate: 15, save: async function () { return this; } };
  t.mock.method(VehicleSale, 'findById', async () => sale);
  const response = await fetch(base + `/api/sales/vehicles/${saleId}/status`, { method: 'PUT', headers: auth, body: JSON.stringify({ status: 'Sold Out', finalNegotiatedPrice: 3900000 }) });
  assert.equal(response.status, 200);
  assert.equal(sale.finalNegotiatedPrice, 3900000);
  assert.equal(sale.status, 'Sold Out');
  assert.equal(Object.hasOwn(sale, 'profitEarned'), false);
});

test('removed financial placeholder returns 404', async t => {
  authenticate(t, 'superadmin');
  const response = await fetch(base + '/api/superadmin/financials', { headers: auth });
  assert.equal(response.status, 404);
});

test('obsolete bank endpoints are unavailable to public and administrator callers', async t => {
  authenticate(t, 'superadmin');
  for (const path of ['/api/bank-details', '/api/admin/bank-details', '/api/owner/bank-details']) {
    for (const method of ['GET', 'PATCH']) {
      const response = await fetch(base + path, { method, headers: auth, ...(method === 'PATCH' ? { body: '{}' } : {}) });
      assert.equal(response.status, 404, `${method} ${path}`);
    }
  }
});

test('historical bank details cannot escape through user, staff or sale serialization', () => {
  const bankData = { bankDetails: { accountNumber: 'private-test-value' }, bankAccount: 'private', accountName: 'private', accountNumber: 'private' };
  for (const Model of [User, Staff, VehicleSale]) {
    const data = Model.hydrate({ _id: userId, name: 'Account', email: 'account@example.test', ...bankData }).toJSON();
    for (const field of Object.keys(bankData)) assert.equal(Object.hasOwn(data, field), false, `${Model.modelName}.${field}`);
  }
});

test('staff statistics describe listings rather than removed identity approvals', async t => {
  authenticate(t, 'superadmin');
  t.mock.method(Vehicle, 'countDocuments', async filter => filter.status === 'active' ? 30 : 2);
  t.mock.method(VehicleMake, 'countDocuments', async () => 3);
  t.mock.method(VehicleModel, 'countDocuments', async () => 4);
  const response = await fetch(base + '/api/subadmin/stats', { headers: auth });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { pendingVehicles: 2, pendingMakes: 3, pendingModels: 4, totalVehicles: 30 });
});

test('obsolete gateway initiation and notification paths are unavailable', async () => {
  for (const path of ['/api/owner/payhere-params', '/api/owner/payhere-notify', '/api/payhere/notify', '/api/owner/subscribe']) {
    const response = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(response.status, 404);
  }
});

test('only marketplace image storage remains, without old payment receipt storage', () => {
  assert.equal(Object.hasOwn(imageStorage, 'receiptStorage'), false);
  assert.ok(imageStorage.vehicleStorage);
  assert.ok(imageStorage.profileStorage);
});

test('editing a sale without image fields preserves existing photos and its user listing type', async t => {
  authenticate(t);
  const sale = { listedBy: userId, listingType: 'user', images: ['https://example.test/own-photo.jpg'], save: async function () { return this; } };
  t.mock.method(VehicleSale, 'findById', async () => sale);
  const response = await fetch(base + `/api/sales/vehicles/${saleId}`, { method: 'PUT', headers: auth, body: JSON.stringify({ title: 'Updated', listingType: 'staff' }) });
  assert.equal(response.status, 200);
  assert.deepEqual(sale.images, ['https://example.test/own-photo.jpg']);
  assert.equal(sale.listingType, 'user');
});

test('sale edits reject malformed or foreign retained-image lists', async t => {
  authenticate(t);
  t.mock.method(console, 'error', () => {});
  t.mock.method(VehicleSale, 'findById', async () => ({ listedBy: userId, images: ['https://example.test/own.jpg'] }));
  for (const existingImages of ['not JSON', '{}', '["https://example.test/not-owned.jpg"]']) {
    const response = await fetch(base + `/api/sales/vehicles/${saleId}`, { method: 'PUT', headers: auth, body: JSON.stringify({ existingImages }) });
    assert.equal(response.status, 400);
  }
});

test('an unauthorized sale edit is rejected before uploading its image', async t => {
  authenticate(t);
  t.mock.method(VehicleSale, 'findById', async () => ({ listedBy: otherId }));
  const upload = t.mock.method(imageStorage.vehicleStorage, '_handleFile', () => { throw new Error('Upload must not run'); });
  const form = new FormData();
  form.append('images', new Blob(['test'], { type: 'image/png' }), 'test.png');
  const response = await fetch(base + `/api/sales/vehicles/${saleId}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: form });
  assert.equal(response.status, 403);
  assert.equal(upload.mock.callCount(), 0);
});

test('sale list filters support literal search and reject invalid price ranges', async t => {
  let captured;
  t.mock.method(VehicleSale, 'find', filters => {
    captured = filters;
    return { select(projection) { assert.equal(projection, '-originalOwnerDetails'); return this; }, sort: async () => [{ title: 'Toyota [Hybrid]', askingPrice: 4000000 }] };
  });
  const response = await fetch(base + '/api/sales/vehicles?search=%5BHybrid%5D&minPrice=3000000&maxPrice=5000000&category=Car');
  assert.equal(response.status, 200);
  assert.equal(captured.$or[0].title.test('Toyota [Hybrid]'), true);
  assert.equal(captured.$or[0].title.test('Toyota H'), false);
  assert.equal(captured.askingPrice.$gte, 3000000);
  assert.deepEqual(captured.category.$in, ['Car']);
  for (const filters of ['minPrice=abc', 'minPrice=-1', 'minPrice=20&maxPrice=10']) assert.equal((await fetch(base + '/api/sales/vehicles?' + filters)).status, 400);
});

test('sale detail handles invalid and missing IDs without disclosing private seller records', async t => {
  t.mock.method(VehicleSale, 'findById', () => ({ select(projection) { assert.equal(projection, '-originalOwnerDetails'); return Promise.resolve(null); } }));
  assert.equal((await fetch(base + '/api/sales/vehicles/invalid')).status, 400);
  assert.equal((await fetch(base + `/api/sales/vehicles/${saleId}`)).status, 404);
});

test('ordinary sellers only receive their own managed sale listings', async t => {
  authenticate(t);
  t.mock.method(VehicleSale, 'find', filter => { assert.equal(filter.listedBy.toString(), userId.toString()); return { sort: async () => [] }; });
  assert.equal((await fetch(base + '/api/sales/staff/vehicles', { headers: auth })).status, 200);
});

test('seller contact links use provided numbers and normalize Sri Lankan mobile numbers', () => {
  assert.deepEqual(getContactLinks('077 123 4567'), { call: 'tel:+94771234567', whatsapp: 'https://wa.me/94771234567' });
  assert.equal(getContactLinks(null), null);
  assert.equal(getContactLinks('not a phone'), null);
});

test('rental detail accepts SEO slugs and conceals hidden listings except from their owner', async t => {
  const rental = { _id: saleId, owner: { _id: userId }, status: 'active', isActive: true, toObject() { return { _id: saleId, title: 'Rental' }; } };
  t.mock.method(Vehicle, 'findById', id => { assert.equal(id, saleId.toString()); return { populate: async () => rental }; });
  assert.equal((await fetch(base + `/api/vehicles/toyota-aqua-colombo--${saleId}`)).status, 200);
  rental.isActive = false;
  assert.equal((await fetch(base + `/api/vehicles/${saleId}`)).status, 404);
  authenticate(t, 'owner');
  assert.equal((await fetch(base + `/api/vehicles/${saleId}`, { headers: auth })).status, 200);
  assert.equal((await fetch(base + '/api/vehicles/invalid')).status, 400);
});

test('partial rental edits preserve weekly/monthly/driver rates and existing photos', async t => {
  authenticate(t, 'owner');
  const photos = [{ url: 'https://example.test/own.jpg', public_id: 'own' }];
  const rental = { _id: saleId, owner: userId, title: 'Original', mobileNumber: '0770000000', photos, pricePerWeek: 50000, pricePerMonth: 190000, driverPricePerDay: 2000, extraKmPrice: 75, kmLimitPerDay: 100, save: async function () { return this; } };
  t.mock.method(Vehicle, 'findById', async () => rental);
  const response = await fetch(base + `/api/vehicles/${saleId}`, { method: 'PUT', headers: auth, body: JSON.stringify({ title: 'Edited' }) });
  assert.equal(response.status, 200);
  assert.equal(rental.title, 'Edited');
  assert.equal(rental.pricePerWeek, 50000);
  assert.equal(rental.pricePerMonth, 190000);
  assert.equal(rental.driverPricePerDay, 2000);
  assert.equal(rental.extraKmPrice, 75);
  assert.deepEqual(rental.photos, photos);
});

test('rental editing rejects malformed retained photos instead of deleting stored photos', async t => {
  authenticate(t, 'owner');
  t.mock.method(Vehicle, 'findById', async () => ({ owner: userId, mobileNumber: '0770000000', photos: [{ url: 'own', public_id: 'own' }] }));
  for (const existingPhotos of ['bad JSON', '{}', '[{"url":"foreign","public_id":"foreign"}]']) {
    const response = await fetch(base + `/api/vehicles/${saleId}`, { method: 'PUT', headers: auth, body: JSON.stringify({ existingPhotos }) });
    assert.equal(response.status, 400);
  }
});

test('rental photo deletion waits until the listing save succeeds', async t => {
  authenticate(t, 'owner');
  const order = [];
  t.mock.method(imageStorage.default.uploader, 'destroy', async id => { order.push('delete:' + id); });
  const rental = { owner: userId, mobileNumber: '0770000000', photos: [{ url: 'own', public_id: 'own' }], save: async () => { order.push('save'); } };
  t.mock.method(Vehicle, 'findById', async () => rental);
  const response = await fetch(base + `/api/vehicles/${saleId}`, { method: 'PUT', headers: auth, body: JSON.stringify({ existingPhotos: '[]' }) });
  assert.equal(response.status, 200);
  assert.deepEqual(order, ['save', 'delete:own']);
});

test('rental ownership blocks unrelated edits/uploads, status changes and deletion', async t => {
  authenticate(t);
  t.mock.method(Vehicle, 'findById', async () => ({ owner: otherId }));
  const upload = t.mock.method(imageStorage.vehicleStorage, '_handleFile', () => { throw Error('Must not upload'); });
  const form = new FormData(); form.append('photos', new Blob(['test'], { type: 'image/png' }), 'test.png');
  assert.equal((await fetch(base + `/api/vehicles/${saleId}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: form })).status, 403);
  assert.equal(upload.mock.callCount(), 0);
  assert.equal((await fetch(base + `/api/vehicles/${saleId}/status`, { method: 'PATCH', headers: auth })).status, 403);
  assert.equal((await fetch(base + `/api/vehicles/${saleId}`, { method: 'DELETE', headers: auth })).status, 403);
});

test('rental owner can toggle visibility and delete with cancellation of associated active requests', async t => {
  authenticate(t, 'owner');
  const rental = { _id: saleId, owner: userId, isActive: true, save: async function () { return this; }, deleteOne: async () => {} };
  t.mock.method(Vehicle, 'findById', async () => rental);
  const cancellations = t.mock.method(Booking, 'updateMany', async (filter, update) => {
    assert.equal(filter.vehicle.toString(), saleId.toString());
    assert.deepEqual(filter.status.$in, ['PENDING', 'CONFIRMED']);
    assert.equal(update.$set.status, 'CANCELLED');
  });
  assert.equal((await fetch(base + `/api/vehicles/${saleId}/status`, { method: 'PATCH', headers: auth })).status, 200);
  assert.equal(rental.isActive, false);
  assert.equal((await fetch(base + `/api/vehicles/${saleId}`, { method: 'DELETE', headers: auth })).status, 200);
  assert.equal(cancellations.mock.callCount(), 1);
});

test('rental search rejects invalid pagination, dates, prices and location before database access', async () => {
  for (const filter of ['page=0', 'limit=10000', 'minPrice=bad', 'minPrice=20&maxPrice=10', 'startDate=2027-02-02&endDate=2027-01-01', 'lat=91&lng=80&radius=50', 'lat=7']) {
    assert.equal((await fetch(base + '/api/vehicles?' + filter)).status, 400, filter);
  }
});

test('date/driver rental filters exclude reserved and blackout vehicles', async t => {
  t.mock.method(User, 'find', () => ({ distinct: async () => [userId] }));
  t.mock.method(Staff, 'find', () => ({ distinct: async () => [] }));
  t.mock.method(Booking, 'find', () => ({ distinct: async () => [saleId] }));
  t.mock.method(Blackout, 'find', () => ({ distinct: async () => [otherId] }));
  t.mock.method(Vehicle, 'aggregate', async pipeline => {
    const filter = pipeline[0].$match;
    assert.deepEqual(filter.driverOption.$in, ['with-driver', 'both']);
    assert.equal(filter._id.$nin.length, 2);
    return [];
  });
  t.mock.method(Vehicle, 'countDocuments', async () => 0);
  assert.equal((await fetch(base + '/api/vehicles?startDate=2027-01-01&endDate=2027-01-02&driverOption=with-driver')).status, 200);
});

test('rental contact inquiries only increment active public listings and record both analytics collections', async t => {
  t.mock.method(Vehicle, 'findOneAndUpdate', async (filter, update) => {
    assert.equal(filter._id, saleId.toString());
    assert.equal(filter.status, 'active'); assert.equal(filter.isActive, true);
    assert.deepEqual(update.$inc, { whatsappClicks: 1 });
    return { _id: saleId, owner: userId, whatsappClicks: 1 };
  });
  const clicks = t.mock.method(ContactClick, 'create', async () => ({ createdAt: new Date() }));
  const events = t.mock.method(ContactEvent, 'create', async () => ({}));
  const response = await fetch(base + `/api/vehicles/vehicle--${saleId}/contact-click`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'whatsapp' }) });
  assert.equal(response.status, 200);
  assert.equal(clicks.mock.callCount(), 1); assert.equal(events.mock.callCount(), 1);
});

test('blocked/deleted accounts cannot change rentals', async t => {
  for (const status of ['blocked', 'deleted']) {
    const userMock = t.mock.method(User, 'findById', () => query({ ...user, status }));
    assert.equal((await fetch(base + `/api/vehicles/${saleId}`, { method: 'DELETE', headers: auth })).status, 403);
    userMock.mock.restore();
  }
});

test('admin overview handles an empty marketplace without crashing', async t => {
  authenticate(t, 'admin');
  t.mock.method(Booking, 'aggregate', async () => []);
  t.mock.method(Vehicle, 'aggregate', async () => []);
  t.mock.method(User, 'countDocuments', async () => 0);
  const response = await fetch(base + '/api/admin/stats', { headers: auth });
  assert.equal(response.status, 200);
  const stats = await response.json();
  assert.equal(stats.bookings.total, 0);
  assert.equal(stats.totalVehicles, 0);
  assert.equal(stats.successRate, 0);
});

test('regular users cannot use admin user, rental or booking management', async t => {
  authenticate(t);
  for (const path of ['/users', '/vehicles', '/bookings', '/audit-logs', '/stats']) {
    assert.equal((await fetch(base + '/api/admin' + path, { headers: auth })).status, 403, path);
  }
  assert.equal((await fetch(base + '/api/admin/bookings/' + saleId + '/cancel', { method: 'PATCH', headers: auth, body: '{}' })).status, 403);
});

test('admin booking history and cancellation remain available with persisted reason and audit', async t => {
  authenticate(t, 'admin');
  const booking = { _id: saleId, status: 'CONFIRMED', save: async function () { return this; } };
  t.mock.method(Booking, 'find', () => ({ populate() { return this; }, sort: async () => [booking] }));
  t.mock.method(Booking, 'findById', async () => booking);
  const logs = [];
  t.mock.method(AuditLog.prototype, 'save', async function () { await this.validate(); logs.push(this.toObject()); return this; });
  const history = await fetch(base + '/api/admin/bookings', { headers: auth });
  assert.equal(history.status, 200);
  assert.equal((await history.json()).length, 1);
  const response = await fetch(base + '/api/admin/bookings/' + saleId + '/cancel', { method: 'PATCH', headers: auth, body: JSON.stringify({ reason: 'Owner requested cancellation' }) });
  assert.equal(response.status, 200);
  assert.equal(booking.status, 'CANCELLED');
  assert.equal(booking.cancellationReason, 'Owner requested cancellation');
  assert.equal(logs[0].action, 'booking_cancel');
  assert.equal(logs[0].resourceType, 'booking');
  assert.equal(logs[0].resourceId.toString(), saleId.toString());
  assert.equal(logs[0].targetUser, undefined);
  assert.equal((await fetch(base + '/api/admin/bookings/' + saleId + '/cancel', { method: 'PATCH', headers: auth, body: '{}' })).status, 400);
});

test('existing sales access switch is mounted for staff and denied to ordinary users', async t => {
  const target = { ...user, _id: otherId, hasSalesAccess: false, save: async function () { return this; } };
  const actor = t.mock.method(User, 'findById', id => query(String(id) === String(otherId) ? target : { ...user, role: 'staff' }));
  t.mock.method(Staff, 'findOne', () => query(null));
  const response = await fetch(base + '/api/subadmin/user/' + otherId + '/toggle-sales-access', { method: 'PUT', headers: auth });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).user.hasSalesAccess, true);
  actor.mock.restore();
  authenticate(t);
  assert.equal((await fetch(base + '/api/subadmin/user/' + otherId + '/toggle-sales-access', { method: 'PUT', headers: auth })).status, 403);
});

test('feedback moderation admits current staff roles while keeping ordinary users out', async t => {
  t.mock.method(Staff, 'findOne', () => query(null));
  t.mock.method(Feedback, 'find', () => ({ populate() { return this; }, sort: async () => [{ _id: saleId, message: 'Test feedback' }] }));
  t.mock.method(Feedback, 'findByIdAndDelete', async () => ({ _id: saleId }));
  for (const role of ['user', 'staff', 'subadmin', 'admin', 'superadmin']) {
    const actor = t.mock.method(User, 'findById', () => query({ ...user, role }));
    for (const [method, suffix] of [['GET', ''], ['DELETE', '/' + saleId]]) {
      assert.equal((await fetch(base + '/api/feedback' + suffix, { method, headers: auth })).status, role === 'user' ? 403 : 200, role + ' ' + method);
    }
    actor.mock.restore();
  }
});

test('admin cannot edit or block higher privilege accounts', async t => {
  authenticate(t, 'admin');
  t.mock.method(Staff, 'findById', () => query({ ...user, _id: otherId, role: 'superadmin' }));
  for (const [method, suffix, body] of [['PUT', '', { name: 'Changed' }], ['PATCH', '/status', { status: 'blocked' }], ['PATCH', '/role', { role: 'user' }]]) {
    assert.equal((await fetch(base + '/api/admin/users/' + otherId + suffix, { method, headers: auth, body: JSON.stringify(body) })).status, 403);
  }
});

test('admin profile and role management remain functional and audited for regular accounts', async t => {
  const target = { ...user, _id: otherId, save: async function () { return this; } };
  t.mock.method(User, 'findById', id => query(String(id) === String(otherId) ? target : { ...user, role: 'admin' }));
  t.mock.method(Staff, 'findById', () => query(null));
  t.mock.method(Staff, 'findOne', () => query(null));
  const logs = [];
  t.mock.method(AuditLog.prototype, 'save', async function () { await this.validate(); logs.push(this.action); return this; });
  const profile = await fetch(base + '/api/admin/users/' + otherId, { method: 'PUT', headers: auth, body: JSON.stringify({ name: 'Updated Seller', phone: '0770000001' }) });
  assert.equal(profile.status, 200); assert.equal(target.name, 'Updated Seller');
  const role = await fetch(base + '/api/admin/users/' + otherId + '/role', { method: 'PATCH', headers: auth, body: JSON.stringify({ role: 'owner' }) });
  assert.equal(role.status, 200); assert.equal(target.role, 'owner');
  assert.deepEqual(logs, ['user_info_update', 'role_change']);
});

test('superadmin contact and founder management persists while admin mutations stay restricted', async t => {
  const actor = t.mock.method(User, 'findById', () => query({ ...user, role: 'superadmin' }));
  t.mock.method(Staff, 'findOne', () => query(null));
  const stored = {};
  t.mock.method(Settings, 'findOne', async ({ key }) => stored[key] || null);
  t.mock.method(Settings, 'create', async data => { stored[data.key] = data; return data; });
  const contact = { email: 'contact@example.test', phone: '0770000000', address: 'Test address', workingHours: 'Weekdays' };
  assert.equal((await fetch(base + '/api/settings/contact', { method: 'PUT', headers: auth, body: JSON.stringify(contact) })).status, 200);
  const founders = [{ name: 'Founder', role: 'Founder', description: 'Team member', image: '' }];
  assert.equal((await fetch(base + '/api/settings/founders', { method: 'PUT', headers: auth, body: JSON.stringify({ founders: JSON.stringify(founders) }) })).status, 200);
  assert.deepEqual(await (await fetch(base + '/api/settings/contact')).json(), contact);
  assert.deepEqual(await (await fetch(base + '/api/settings/founders')).json(), founders);
  actor.mock.restore();
  t.mock.method(User, 'findById', () => query({ ...user, role: 'admin' }));
  for (const path of ['contact', 'founders']) {
    assert.equal((await fetch(base + '/api/settings/' + path, { method: 'PUT', headers: auth, body: '{}' })).status, 403);
  }
});

test('real maintenance settings persist and dormant fake settings endpoint returns 404', async t => {
  authenticate(t, 'superadmin');
  const setting = { value: false, save: async function () { return this; } };
  t.mock.method(Settings, 'findOne', async () => setting);
  const response = await fetch(base + '/api/settings/maintenance', { method: 'PUT', headers: auth, body: JSON.stringify({ isMaintenanceMode: true, maintenanceTitle: 'Test upgrade' }) });
  assert.equal(response.status, 200);
  assert.equal(setting.value.isMaintenanceMode, true);
  assert.equal(setting.value.maintenanceTitle, 'Test upgrade');
  assert.equal((await fetch(base + '/api/superadmin/settings', { method: 'PATCH', headers: auth, body: '{}' })).status, 404);
});

test('maintenance allows active moderators but blocks suspended staff', async t => {
  t.mock.method(Settings, 'findOne', async () => ({ value: { isMaintenanceMode: true } }));
  for (const [role, status, expected] of [['subadmin', 'active', 200], ['staff', 'active', 200], ['admin', 'blocked', 503], ['superadmin', 'deleted', 503], ['user', 'active', 503]]) {
    const actor = t.mock.method(User, 'findById', () => query({ ...user, role, status }));
    const staff = t.mock.method(Staff, 'findOne', () => query(null));
    assert.equal((await fetch(base + '/maintenance-probe', { headers: auth })).status, expected, role + '/' + status);
    actor.mock.restore(); staff.mock.restore();
  }
});

test('audit records support staff collections and all retained administrative actions', async t => {
  const records = [];
  t.mock.method(AuditLog.prototype, 'save', async function () { await this.validate(); records.push(this.toObject()); return this; });
  const actor = new Staff({ _id: userId, name: 'Admin', email: 'staff@example.test', role: 'admin' });
  for (const action of ['user_info_update', 'user_status_change', 'role_change', 'vehicle_create_for_user', 'vehicle_delete', 'booking_cancel']) {
    await logAdminAction({ user: actor, headers: {}, ip: '127.0.0.1' }, action, otherId, {}, 'Staff');
  }
  assert.equal(records.length, 6);
  assert.equal(records[0].performedByModel, 'Staff');
  assert.equal(records[0].targetUserModel, 'Staff');
  assert.equal(records[4].resourceType, 'vehicle');
  assert.equal(records[4].targetUser, undefined);
});
