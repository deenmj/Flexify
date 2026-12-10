import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import authRoutes from '../routes/auth.js';
import userRoutes from '../routes/userRoutes.js';
import adminRoutes from '../routes/adminRoutes.js';
import subadminRoutes from '../routes/subadminRoutes.js';
import superAdminRoutes from '../routes/superAdminRoutes.js';
import salesRoutes from '../routes/salesRoutes.js';
import vehicleRoutes from '../routes/vehicleRoutes.js';
import settingsRoutes from '../routes/settingsRoutes.js';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import Vehicle from '../models/Vehicle.js';
import VehicleSale from '../models/VehicleSale.js';
import Booking from '../models/booking.js';
import cloudinary from '../utils/cloudinary.js';
import { extractPublicIdFromUrl } from '../utils/cloudinaryHelpers.js';
import ogHandler from '../../flexify-app/api/og.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');

let clientCounter = 100;

async function startApp(t) {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'phase26-test-secret';
  const ip = `127.0.1.${++clientCounter}`;
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/subadmin', subadminRoutes);
  app.use('/api/superadmin', superAdminRoutes);
  app.use('/api/sales', salesRoutes);
  app.use('/api/vehicles', vehicleRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use((_req, res) => res.status(404).json({ message: 'Not found' }));
  app.use((err, _req, res, _next) => res.status(500).json({ message: err.message }));

  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (urlPath, options = {}) =>
    fetch(base + urlPath, {
      ...options,
      headers: {
        'X-Forwarded-For': ip,
        ...(options.body && typeof options.body === 'string' ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  return { base, request };
}

test('full user lifecycle: register, verify OTP, login, profile read/update, and logged-out rejection', async t => {
  const store = new Map();
  let nextId = 1;

  t.mock.method(User, 'findOne', async filter => {
    for (const u of store.values()) {
      if (filter.email && u.email === filter.email) return u;
    }
    return null;
  });
  t.mock.method(Staff, 'findOne', async () => null);
  const makeQuery = val => ({
    populate() { return this; },
    select() { return this; },
    then(resolve, reject) { return Promise.resolve(val).then(resolve, reject); },
  });
  t.mock.method(Staff, 'findById', () => makeQuery(null));
  t.mock.method(User, 'findById', id => makeQuery(store.get(String(id)) || null));
  t.mock.method(User, 'create', async data => {
    const id = `65000000000000000000000${nextId++}`;
    const hashed = await bcrypt.hash(data.password, 4);
    const doc = {
      _id: id,
      id,
      name: data.name,
      email: data.email,
      password: hashed,
      phone: '',
      address: '',
      provider: data.provider || 'local',
      role: 'user',
      status: 'active',
      verified: Boolean(data.verified),
      otpCode: data.otpCode,
      otpExpires: data.otpExpires,
      rentWishlist: [],
      saleWishlist: [],
      async save() {
        store.set(id, this);
        return this;
      },
      toObject() {
        return {
          _id: this._id,
          name: this.name,
          email: this.email,
          phone: this.phone,
          address: this.address,
          role: this.role,
          status: this.status,
          verified: this.verified,
        };
      },
    };
    store.set(id, doc);
    return doc;
  });

  const prevEnv = [process.env.BREVO_API_KEY, process.env.BREVO_SENDER_EMAIL];
  process.env.BREVO_API_KEY = 'fixture';
  process.env.BREVO_SENDER_EMAIL = 'noreply@example.test';
  t.after(() => {
    if (prevEnv[0] === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = prevEnv[0];
    if (prevEnv[1] === undefined) delete process.env.BREVO_SENDER_EMAIL;
    else process.env.BREVO_SENDER_EMAIL = prevEnv[1];
  });

  const nativeFetch = globalThis.fetch;
  t.mock.method(globalThis, 'fetch', (url, options) =>
    String(url).startsWith('https://api.brevo.com/')
      ? Promise.resolve({ ok: true, json: async () => ({ messageId: 'fixture-otp' }) })
      : nativeFetch(url, options)
  );

  const { request } = await startApp(t);

  // 1. Register
  const signupRes = await request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name: 'Test Renter', email: 'renter@example.test', password: 'ValidPassword1' }),
  });
  assert.equal(signupRes.status, 201);
  const signupData = await signupRes.json();
  assert.equal(signupData.requireOtp, true);

  const created = [...store.values()][0];
  assert.ok(created);
  assert.match(created.otpCode, /^\d{4}$/);

  // 2. Unverified login blocked
  const blockedLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'renter@example.test', password: 'ValidPassword1' }),
  });
  assert.equal(blockedLogin.status, 403);

  // 3. Verify OTP
  const verifyRes = await request('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email: 'renter@example.test', otp: created.otpCode }),
  });
  assert.equal(verifyRes.status, 200);
  const verifyData = await verifyRes.json();
  assert.ok(verifyData.token);
  assert.equal(created.verified, true);

  // 4. Login
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'renter@example.test', password: 'ValidPassword1' }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.ok(loginData.token);
  assert.equal(Object.hasOwn(loginData.user, 'isKycVerified'), false);
  assert.equal(Object.hasOwn(loginData.user, 'bankDetails'), false);

  // 5. Profile fetch (/api/auth/me)
  const meRes = await request('/api/auth/me', {
    headers: { Authorization: `Bearer ${loginData.token}` },
  });
  assert.equal(meRes.status, 200);
  const meData = await meRes.json();
  assert.equal(meData.email, 'renter@example.test');

  // 6. Profile update (/api/users/update-profile)
  const updateRes = await request('/api/users/update-profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${loginData.token}` },
    body: JSON.stringify({ name: 'Updated Renter', phone: '0771234567', address: 'Colombo 07' }),
  });
  assert.equal(updateRes.status, 200);
  const updateData = await updateRes.json();
  assert.equal(updateData.user.name, 'Updated Renter');
  assert.equal(updateData.user.phone, '0771234567');
  assert.equal(updateData.user.address, 'Colombo 07');

  // 7. Logged-out requests (no bearer token) are rejected
  const loggedOutMe = await request('/api/auth/me');
  assert.equal(loggedOutMe.status, 401);
  const loggedOutProfile = await request('/api/users/update-profile', {
    method: 'PUT',
    body: JSON.stringify({ name: 'Anonymous' }),
  });
  assert.equal(loggedOutProfile.status, 401);
});

test('all removed KYC, pricing, subscription, commission, bank and PayHere endpoints stay 404', async t => {
  const admin = {
    _id: '650000000000000000000099',
    id: '650000000000000000000099',
    email: 'admin@example.test',
    role: 'superadmin',
    status: 'active',
    verified: true,
  };
  t.mock.method(Staff, 'findById', () => ({
    select() { return this; },
    then(resolve, reject) { return Promise.resolve(admin).then(resolve, reject); },
  }));
  t.mock.method(User, 'findById', () => ({
    select() { return this; },
    then(resolve, reject) { return Promise.resolve(null).then(resolve, reject); },
  }));

  const { request } = await startApp(t);
  const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET);
  const headers = { Authorization: `Bearer ${token}` };

  const removedEndpoints = [
    ['GET', '/api/admin/users/123/kyc'],
    ['DELETE', '/api/admin/users/123/kyc'],
    ['PUT', '/api/subadmin/approve-user/123'],
    ['PUT', '/api/subadmin/reject-user/123'],
    ['GET', '/api/subadmin/pending-users'],
    ['PATCH', '/api/admin/users/123/subscription'],
    ['GET', '/api/pricing'],
    ['GET', '/api/plans'],
    ['GET', '/api/subscriptions'],
    ['GET', '/api/admin/financials'],
    ['GET', '/api/superadmin/financials'],
    ['GET', '/api/bank-details'],
    ['PUT', '/api/bank-details'],
    ['GET', '/api/admin/bank-details'],
    ['GET', '/api/owner/bank-details'],
    ['POST', '/api/owner/payhere-params'],
    ['POST', '/api/owner/payhere-notify'],
    ['POST', '/api/payhere/notify'],
    ['POST', '/api/owner/subscribe'],
  ];

  for (const [method, endpoint] of removedEndpoints) {
    const res = await request(endpoint, { method, headers });
    assert.equal(res.status, 404, `Expected 404 for ${method} ${endpoint}, got ${res.status}`);
  }
});

test('Vercel OG serverless handler escapes HTML/attribute characters from listing data', async t => {
  const nativeFetch = globalThis.fetch;
  t.mock.method(globalThis, 'fetch', url => {
    const s = String(url);
    if (s.endsWith('/')) {
      return Promise.resolve({
        ok: true,
        text: async () => '<html><head><title>Rentify</title><meta name="description" content="Base" /></head><body></body></html>',
      });
    }
    if (s.includes('/vehicles/abc123')) {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          make: 'Toyota"><script>alert(1)</script>',
          model: 'Aqua',
          year: 2021,
          transmission: 'Auto',
          fuelType: 'Hybrid',
          city: 'Colombo',
          pricePerDay: 9000,
          photos: [{ url: 'javascript:alert(1)' }],
        }),
      });
    }
    return nativeFetch(url);
  });

  const headers = {};
  let statusCode = 0;
  let body = '';
  const res = {
    setHeader(k, v) { headers[k] = v; },
    status(code) { statusCode = code; return this; },
    send(payload) { body = payload; return this; },
  };

  await ogHandler({ query: { slug: 'toyota-aqua--abc123' }, headers: { host: 'rentify.lk' } }, res);
  assert.equal(statusCode, 200);
  assert.equal(body.includes('<script>alert(1)</script>'), false);
  assert.equal(body.includes('javascript:alert(1)'), false);
  assert.equal(body.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
  assert.equal(body.includes('https://rentify.lk/og-image.png'), true);
});

test('frontend static internal links match App.tsx routes and robots.txt references canonical sitemap', () => {
  const appSource = fs.readFileSync(path.join(repoRoot, 'flexify-app/src/App.tsx'), 'utf8');
  const definedRoutes = new Set([...appSource.matchAll(/path="([^"]+)"/g)].map(m => m[1]));

  const srcDir = path.join(repoRoot, 'flexify-app/src');
  const walk = dir =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []
    );

  for (const file of walk(srcDir)) {
    const content = fs.readFileSync(file, 'utf8');
    for (const m of content.matchAll(/(?:to|href)=["']([^"']+)["']/g)) {
      const target = m[1];
      assert.notEqual(target, '#', `Placeholder # link found in ${file}`);
      if (!target.startsWith('/')) continue;
      const cleanPath = target.split('?')[0].split('#')[0];
      const matched =
        definedRoutes.has(cleanPath) ||
        (cleanPath.startsWith('/guides/') && definedRoutes.has('/guides/:slug')) ||
        (cleanPath.startsWith('/buy/') && definedRoutes.has('/buy/:id')) ||
        (cleanPath.startsWith('/vehicles/') && definedRoutes.has('/vehicles/:id'));
      assert.equal(matched, true, `Unrouted internal link ${cleanPath} in ${file}`);
    }
  }

  const robots = fs.readFileSync(path.join(repoRoot, 'flexify-app/public/robots.txt'), 'utf8');
  assert.match(robots, /^Sitemap:\s*https:\/\/rentify\.lk\/sitemap\.xml/m);
  for (const blocked of ['/admin', '/staff', '/ceo-master-portal', '/auth', '/dashboard', '/api']) {
    assert.ok(robots.includes(`Disallow: ${blocked}`), `robots.txt missing Disallow: ${blocked}`);
  }
});

test('Explore default query (?radius=10&sort=newest without lat/lng) returns active rental vehicles instead of 400', async t => {
  const ownerId = '650000000000000000000010';
  t.mock.method(User, 'find', () => ({ distinct: async () => [ownerId] }));
  t.mock.method(Staff, 'find', () => ({ distinct: async () => [] }));
  t.mock.method(Vehicle, 'aggregate', async () => [{ _id: '650000000000000000000011', title: 'Suzuki Every', status: 'active', isActive: true }]);
  t.mock.method(Vehicle, 'countDocuments', async () => 1);

  const { request } = await startApp(t);
  const res = await request('/api/vehicles?radius=10&sort=newest');
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.vehicles.length, 1);
  assert.equal(data.vehicles[0].title, 'Suzuki Every');
});

test('deleting a sale or rental vehicle removes both the database record and its Cloudinary images', async t => {
  assert.equal(
    extractPublicIdFromUrl('https://res.cloudinary.com/demo/image/upload/v1740001234/flexify/vehicles/sale-car-1.webp'),
    'flexify/vehicles/sale-car-1'
  );
  assert.equal(
    extractPublicIdFromUrl('https://res.cloudinary.com/demo/image/upload/w_800,q_auto/v1740001234/flexify/vehicles/sale-car-2.jpg'),
    'flexify/vehicles/sale-car-2'
  );
  assert.equal(extractPublicIdFromUrl('https://example.com/not-cloudinary.jpg'), null);

  const sellerId = '650000000000000000000020';
  const saleId = '650000000000000000000021';
  const rentalId = '650000000000000000000022';
  const seller = { _id: sellerId, id: sellerId, role: 'owner', status: 'active', verified: true, hasSalesAccess: true };

  const makeQuery = val => ({
    select() { return this; },
    then(resolve, reject) { return Promise.resolve(val).then(resolve, reject); },
  });
  t.mock.method(Staff, 'findById', () => makeQuery(null));
  t.mock.method(User, 'findById', () => makeQuery(seller));

  const destroyed = [];
  t.mock.method(cloudinary.uploader, 'destroy', async publicId => {
    destroyed.push(publicId);
    return { result: 'ok' };
  });

  let deletedSaleId = null;
  t.mock.method(VehicleSale, 'findById', async () => ({
    _id: saleId,
    listedBy: sellerId,
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1740001234/flexify/vehicles/sale-1.webp',
      'https://res.cloudinary.com/demo/image/upload/v1740001234/flexify/vehicles/sale-2.jpg',
    ],
  }));
  t.mock.method(VehicleSale, 'findByIdAndDelete', async id => { deletedSaleId = id; return { _id: id }; });

  let rentalDeleted = false;
  t.mock.method(Vehicle, 'findById', async () => ({
    _id: rentalId,
    owner: sellerId,
    photos: [{ url: 'https://res.cloudinary.com/demo/image/upload/v1/flexify/vehicles/rent-1.webp', public_id: 'flexify/vehicles/rent-1' }],
    async deleteOne() { rentalDeleted = true; },
  }));
  t.mock.method(Booking, 'updateMany', async () => ({ modifiedCount: 0 }));

  const { request } = await startApp(t);
  const token = jwt.sign({ id: sellerId }, process.env.JWT_SECRET);
  const headers = { Authorization: `Bearer ${token}` };

  const saleDel = await request(`/api/sales/vehicles/${saleId}`, { method: 'DELETE', headers });
  assert.equal(saleDel.status, 200);
  assert.equal(deletedSaleId, saleId);
  assert.deepEqual(destroyed.slice(0, 2).sort(), ['flexify/vehicles/sale-1', 'flexify/vehicles/sale-2']);

  const rentDel = await request(`/api/vehicles/${rentalId}`, { method: 'DELETE', headers });
  assert.equal(rentDel.status, 200);
  assert.equal(rentalDeleted, true);
  assert.equal(destroyed.includes('flexify/vehicles/rent-1'), true);
});
