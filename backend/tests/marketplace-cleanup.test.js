import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import VehicleSale from '../models/VehicleSale.js';
import adminRoutes from '../routes/adminRoutes.js';
import subadminRoutes from '../routes/subadminRoutes.js';
import salesRoutes from '../routes/salesRoutes.js';
import { publicAccount } from '../utils/publicAccount.js';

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
  app.use((_req, res) => res.sendStatus(404));
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
function authenticate(t, role = 'user') {
  t.mock.method(User, 'findById', () => query({ ...user, role }));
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

test('ordinary signed-in seller can create a sale without identity verification', async t => {
  authenticate(t);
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
