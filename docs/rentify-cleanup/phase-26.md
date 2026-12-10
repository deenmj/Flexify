# Phase 26 — full application testing

Test date: 2026-12-10.

## Automated backend and static verification

- `node --test backend/tests/*.test.js`: **81/81 tests pass** (77 carried forward from Phases 2–25 plus 4 new Phase 26 suites in `backend/tests/phase26-full-flows.test.js`).
- Added coverage in `backend/tests/phase26-full-flows.test.js`:
  - Full user lifecycle: `/api/auth/signup` -> unverified login rejection -> `/api/auth/verify-otp` -> `/api/auth/login` -> `/api/auth/me` -> `/api/users/update-profile` -> logged-out 401 rejection.
  - Exhaustive 404 check across 19 removed KYC, pricing, plan, subscription, commission, bank-details and PayHere endpoints even with an authenticated Super Admin bearer token.
  - Vercel OG serverless function (`flexify-app/api/og.js`) HTML/attribute escaping and URL protocol validation.
  - Static link & route integrity check confirming zero placeholder `#` links, all internal static links matching `flexify-app/src/App.tsx`, and `flexify-app/public/robots.txt` blocking private paths and referencing `https://rentify.lk/sitemap.xml`.
- Existing test suites cover rental CRUD/search/filters/contact analytics, buy/sell CRUD/browse/detail/contact links, admin/superadmin/staff user/rental/sales/content/social/maintenance management, contact form Brevo delivery/validation, sitemap XML, socket auth, upload validation and Mongoose 9 password hashing.

## Local browser end-to-end verification

Verified in a real Chromium browser against `http://127.0.0.1:5173` (Vite) backed by `backend/tests/fixtures/marketplace-browser-server.js` on `http://127.0.0.1:5001`:

- **Public pages**: `/home`, `/explore`, `/vehicles/fixture-rental-car--640000000000000000000002`, `/buy`, `/buy/640000000000000000000003`, `/guides`, `/guides/first-time-car-rental-checklist`, `/about`, `/faq`, `/how-it-works`, `/contact`, `/privacy-policy`, `/terms-and-conditions` — all rendered with expected headings, content, zero uncaught JS/runtime errors, and no obsolete KYC/pricing/subscription/commission/bank/PayHere UI.
- **Regression fix verified**: Clicking `"List Vehicle"` while logged out on `/explore` navigated cleanly to `/auth` (previously threw `ReferenceError: navigate is not defined`).
- **Authenticated fixture flow**: Signed in at `/auth`, verified `/profile`, `/dashboard` (rental & sales tabs), and `/ceo-master-portal` (9 retained tabs including `Site Settings` contact/social/founders and `Platform Settings` maintenance/corporate partners; confirmed zero obsolete KYC/pricing/plan/subscription/commission/bank/PayHere tabs).

## Recorded limits

- Automated backend tests and the local browser run use model/collection/email/cloud doubles rather than live MongoDB, Cloudinary, Brevo or Google OAuth. Live production database writes, real Cloudinary image uploads, real Brevo email delivery and live OAuth callback behavior still require verification against the deployed production services.
