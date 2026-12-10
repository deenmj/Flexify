# Phase 1 — current-codebase inspection

Audit date: 2026-12-10 (Asia/Colombo).
Baseline: `ce5577f` from `origin/main`. Working branch: `hamdhan`.

## Delivery boundary

Phase 1 is inspection, dependency mapping, and baseline verification. It does not
claim that the remaining 28 implementation phases are complete.

The earlier bulk cleanup commit `624adef` replaced entire dashboards and removed
legitimate functionality. Its changes have been reversed before continuing. The
application files in this delivery match `ce5577f`; this audit is the only net
addition relative to that baseline. All later cleanup must use targeted edits.

## Current architecture and functions to preserve

| Area | Source | Findings and preservation requirements |
| --- | --- | --- |
| Frontend | `flexify-app/package.json`, `src/App.tsx`, `src/main.tsx` | React 19, TypeScript, Vite, React Router, Ant Design, Helmet, Socket.IO. Preserve existing layouts and role routing. |
| API client | `flexify-app/src/api.ts` | Development API defaults to localhost:5000; production defaults to api.rentify.lk. Contains obsolete API methods alongside legitimate rental, sales, review, settings, notification, feedback, and analytics methods. |
| Backend | `backend/server.js` | Express, Helmet, rate limits, CORS, Socket.IO, JWT, Passport. Mounted groups: auth, users, vehicles, admin, subadmin, sales, reviews, notifications, settings, feedback, sitemap, superadmin. |
| Database | `backend/config/db.js`, `backend/models/` | Mongoose/MongoDB. Startup contains an automatic staff-to-user migration that rewrites IDs and drops a staff collection. Do not start against the configured database for audit. Remove automatic destructive migration through a separately tested change before runtime testing. |
| Accounts | `routes/auth.js`, `config/passport.js`, `middleware/authMiddleware.js`, `models/User.js`, `models/Staff.js` | Local email/OTP login, password reset, Google OAuth, JWT; staff and user collections both used. Email verification is legitimate and must survive removal of identity verification. |
| Rentals | `models/Vehicle.js`, `routes/vehicleRoutes.js`, `controllers/vehicleController.js` | Public browsing, search/filters, details, owner CRUD, visibility toggle, makes/models, public statistics and contact-click analytics. Preserve driver charges, daily/weekly/monthly rental prices and kilometre charges. These are vehicle prices, not platform plans. |
| Rental screens | `Home`, `Explore`, `VehicleDetail`, `ListVehicle`, `EditVehicle`, `ManageVehicle`, `Dashboard` | Preserve listings, ownership checks, renter/owner contact and management. Dashboard also contains rental/sale wishlists, which must not disappear. |
| Bookings/availability | `models/booking.js`, `models/Blackout.js`, booking/blackout routes and controllers | Source files exist, but booking and blackout route groups are not mounted in server.js. Do not describe them as working public APIs. Verify actual UI dependencies and repair where needed in Phase 9. |
| Vehicle sales | `models/VehicleSale.js`, `routes/salesRoutes.js` | Create, edit, list, detail, status and delete routes remain mounted under /api/sales. Mutation checks include listing owner/staff roles. Public output excludes originalOwnerDetails. Preserve these APIs and audit staff permissions. |
| Sales screens | `VehicleSalesGallery`, `VehicleSaleDetails`, `components/AddVehicleSale`, `Dashboard`, `StaffDashboard`, `Navbar` | Preserve /buy and /buy/:id, filters, listing creation/edit/delete, seller contact, and staff moderation. Existing sales-access request workflow is separate from KYC and needs a considered decision, not wholesale deletion. |
| Admin | `AdminDashboard`, `controllers/adminController.js`, `routes/adminRoutes.js` | Preserve users, profile edits, roles/status, rental management, vehicles created on behalf of a user, bookings, audit log, contact analytics, feedback and legitimate site settings. |
| Super Admin | `SuperAdminDashboard`, `routes/superAdminRoutes.js`, settings controller | Preserve staff management, maintenance settings, contact information, founders/About content and feedback; remove only obsolete financial/commission/bank sections. |
| Staff | `StaffDashboard`, `routes/subadminRoutes.js`, subadmin/review controllers | Preserve sale management, rental moderation, make/model moderation, review moderation, feedback, notification-email preferences and appropriate role restrictions. |
| Uploads | `utils/upload.js`, `utils/cloudinary.js`, auth/settings routes | Cloudinary vehicle/profile/founder images plus legacy identity/receipt storage; avatar disk-storage code also exists. Remove only obsolete storage after checking imports. Existing MIME and size checks need security review. |
| Email/notifications | `utils/sendEmail.js`, `utils/notifier.js`, notification model/controller, Socket.IO contexts | Email actually uses Brevo REST API. Preserve account, listing-moderation and booking communications; remove identity and plan-expiry templates only. Escape user content in templates during security work. |

## Systems that need removal

| System | Dependencies located | Target phase |
| --- | --- | --- |
| Identity verification | Unused documents schema; middleware gates; admin KYC endpoints; subadmin controller functions/imports; auth payload/normalization; owner badges/details; notification types; email templates; Cloudinary storage; historical scripts/docs | 2 |
| Plans/subscriptions | Unused subscription schema; rental create/visibility checks; admin role promotion and subscription update endpoint; api.ts methods; expiry emails; subscriptionCron.js; migrateTiers.js | 3 |
| Commission | VehicleSale.commissionRate; sale create/update/status calculations; AddVehicleSale payload; StaffDashboard values; SuperAdmin financial placeholders | 4 |
| Bank details | api.ts BankDetailsData/bankDetailsApi; Admin/SuperAdmin bank forms, fetch effects, navigation | 5 |
| PayHere | Legacy owner API helpers in api.ts and PAYHERE_* keys in local .env and .env.example. No PayHere route group is mounted in the inspected server. | 6 |
| Other payment references | Admin payment helpers and handlers, fake financial endpoint, receipt storage, old documentation. Agreed vehicle prices and owner/renter arrangements are legitimate. | 7 |

Several obsolete schema definitions are already disconnected from User, while
controllers still read/write those fields. Historical documents claiming cleanup
is complete cannot be used as proof. Validate source and behavior at each phase.

## Public pages, content, and indexing

Current routes include /home, /explore, /buy, /buy/:id, /vehicles/:id, /about, /faq,
/contact, /help, and /privacy. The root redirects according to authentication/role.
HowItWorks.tsx, Guides.tsx, and TermsAndConditions.tsx exist but are not routed.

| Finding | Required follow-up |
| --- | --- |
| About/Home/Explore/detail content makes unverified owner/market-leading/security claims. | Phase 11–12/20: use factual rental + sales language; preserve dynamic founders. |
| How It Works lacks four complete user journeys and its route. | Phase 13: renters, owners, buyers, sellers with accurate publication rules. |
| FAQ describes obsolete verification, payment simulation and a 5% commission. | Phase 14: rewrite against the final application. |
| Privacy page combines old terms with identity-document and PayHere claims. | Phase 15: inspect actual collection/services, distinguish current and legacy data, add date and rights/contact sections. |
| Terms is a short unrouted page; footer terms link is '#'. | Phase 16: complete terms and real route; add /privacy-policy alias/canonical decision. |
| Contact.handleSubmit only shows success, clears the form and schedules a UI reset; it sends nothing. Subject is absent. Frontend/backend also contain invented fallback contact details. | Phase 17: real validated submission using Brevo infrastructure; accurate success/failure; configured contact details only. |
| Footer social anchors are '#'; no complete social settings flow was found in the inspected settings routes/controller. | Phase 18: implement persisted Super Admin Facebook/Instagram/X/LinkedIn settings and hide missing links. |
| Guides are excerpts with '#' Read more links, not full articles. | Phase 19: useful original articles and detail URLs, not paragraph-only cards. |
| SEO component supports title, description, canonical, Open Graph, robots and JSON-LD. Authentication/private page indexing is inconsistent. | Phase 20: inspect each public/private route, headings, canonical behavior, status handling and assets. |
| Sitemap queries rental status 'approved', whereas Vehicle uses 'active'; it includes auth/list-vehicle and omits sales/guides. | Phase 21: correct public visibility filters, add sales/articles and remove private URLs. |
| Vercel rewrites /sitemap.xml to api.rentify.lk/api/sitemap.xml. robots blocks some private pages but omits dashboards/APIs/reset flows. | Phase 22: align robots/sitemap without treating robots as access control. |
| No AdSense publisher integration was found in the inspected source. | Phase 23–24: prepare structure, do not invent a publisher ID or submit the site. AdSense approval is not established by build success. |

## Environment and security findings

Only environment variable names were recorded; no values are included here.

- Runtime depends on MONGO_URI, JWT_SECRET, origin/frontend/backend URLs, Google
  OAuth settings, CLOUDINARY_NAME/CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET, and
  BREVO_API_KEY/BREVO_SENDER_EMAIL/BREVO_SENDER_NAME.
- .env.example still describes SMTP/EMAIL_USER/EMAIL_PASS and PayHere rather than
  the current Brevo email implementation.
- .env.development uses CLOUDINARY_CLOUD_NAME while runtime reads CLOUDINARY_NAME.
  Normal dotenv loading does not automatically select .env.development.
- backend/.env is ignored; backend/.env.development is tracked. Review tracked
  configuration privately for actual credentials and fix ignoring/templates in
  Phases 25/28. Do not publish secret values or delete legitimate configuration.
- protect rejects blocked accounts but needs consistent deleted-account checks;
  socket authorization also needs account-status checks.
- Sale ownership, staff capabilities, input validation, public-data projections,
  upload validation and account-token disclosure require focused tests.
- Never run database migrations, seeding or email-delivery tests against production
  as a side effect of this inspection.

## Verification and limitations

- `git diff ce5577f --exit-code` passed immediately after reversing the bulk
  cleanup: application files were restored exactly to the upstream baseline.
- Frontend `npm run build`: PASS, with a large Ant Design chunk warning.
- Backend `node --check`: PASS for all 63 JavaScript files outside node_modules.
- Frontend `npx --no-install tsc -b --pretty false`: FAIL on existing baseline
  errors. Examples: duplicate User.verified, removed/missing User fields, missing
  adminApi.cancelBooking, Ant Design Divider orientation compatibility, implicit
  any parameters and unused imports. Vite build does not type-check the app.
- Database runtime, authenticated CRUD, browser/mobile behavior, live email delivery
  and public-site availability were not tested. They remain Phase 26/29 work.
- No live data or external configuration was changed by the audit.

## Phase ledger and delivery sequence

Phase 1 inspection is complete locally. Push/merge completion must be verified
against remote refs before calling this phase delivered.

Phases 2–29 are pending on this restored baseline. Order: identity cleanup; plans;
commission; bank details; PayHere; payment audit; sales regression; rental regression;
admin cleanup; public content; About; How It Works; FAQ; privacy; terms; contact;
social settings; guides; SEO; sitemap; robots; AdSense preparation; future publisher
configuration; security; full test; repository search; environment; final build.

For each phase: make targeted changes, run relevant checks, record evidence and
remaining limits, commit to hamdhan, push, then merge into main after successful
verification and remote freshness checks. Stop for authentication/access failures
instead of claiming the remote operation succeeded. Preserve the existing
dashboard layout and every legitimate function throughout.
