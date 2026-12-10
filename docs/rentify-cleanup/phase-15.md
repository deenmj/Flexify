# Phase 15 — Privacy Policy based on the application

Completed: 2026-12-10.

Published /privacy-policy with canonical metadata and a 10 December 2026 update
date. /privacy redirects to it. Footer, FAQ and sign-in privacy links use the new
URL; Cookies & Browser Storage links to the real section. Removed the sign-up
notice that labelled the privacy page as Terms; a real Terms page remains Phase
16. The policy has 13 sections with a linked contents list and readable layout.

## Data-flow evidence

| Area | Inspected implementation | Disclosure |
| --- | --- | --- |
| Account/profile | models/User.js, Staff.js; userRoutes.js; auth.js | Name/email/phone/address/profile images, role/status, preferences, wishlists, hashed local passwords and sign-in/reset information. |
| Optional Google sign-in | config/passport.js; routes/auth.js | Profile name, email and image; no Google password. |
| Rental and sale listings | Vehicle.js; VehicleSale.js; vehicleController.js; salesRoutes.js | Specifications/photos/prices/location/contact data; rental owner email is part of public listing data. Original-owner sale details are excluded from public responses, retained for authorised management. |
| Inquiries | ContactClick.js; ContactEvent.js; trackContactClick | Rental click type, vehicle, time, account where available and owner event association; no claim to record external call/message content. |
| Feedback/reviews/history | Feedback.js; Review.js; booking.js; mounted feedback/review routes | Submitted content/reply details and existing rental records. Dormant booking checkout is not described as a live payment service. |
| Security/audits | authMiddleware.js; server.js rate limiter; auditLogger.js | Account checks, password hashing, request/IP handling and administrative audit metadata. No encryption, total security or compliance guarantee. |
| Browser storage | AuthContext; ListVehicle/EditVehicle; ScrollRestoration; ErrorBoundary | Local sign-in/account values and session drafts/scroll/error state; no invented authentication-cookie implementation. |
| Location | LocationModal.tsx | Typed Nominatim queries and optional browser-permitted coordinates. |
| Email/images | sendEmail.js; cloudinary.js; settingsController.js | Brevo service emails and Cloudinary image uploads/delivery. |
| Other external requests | index.html; Navbar/Profile/About/detail components | Google Fonts, Unsplash, UI Avatars (including display-name query values), optional external phone/WhatsApp contact. |
| Advertising | source/public/index scan | No current Google Analytics/AdSense integration claimed. |
| Retention/rights | model schemas; profile/dashboard controls | No invented auto-purge, self-service account erasure or fixed response deadline. Hiding is distinct from deletion; privacy requests use published support contact channels. |

The policy covers uses, user content, communications, cookies/storage, analytics,
service providers/sharing and possible international processing, security,
retention, privacy requests, children's privacy, changes and contact. It does not
reintroduce removed identity/payment systems or claim certification under law.

Provider links checked against official sources: [Cloudinary](https://cloudinary.com/privacy),
[Brevo](https://www.brevo.com/legal/privacypolicy/),
[Google](https://policies.google.com/privacy),
[Google OAuth scopes](https://developers.google.com/identity/protocols/oauth2/scopes),
[OpenStreetMap Foundation](https://osmfoundation.org/wiki/Privacy_Policy),
[UI Avatars](https://ui-avatars.com/), [Unsplash](https://unsplash.com/privacy),
and the [Sri Lankan Data Protection Authority](https://www.dpa.gov.lk/).
Brevo's policy body was not readable through the research tool; the application's
actual REST email implementation establishes its use. Hosting contracts, database
regions, provider account settings and historical data were not inspected or
changed; no precise residency or purge guarantee is made.

## Validation

- Production frontend builds for each phase; final build includes anchor fixes.
- Prior 45 isolated API/model/helper tests still pass. No backend behavior changed
  in Phases 11–15.
- Local browser: 16 FAQ questions match 16 schema entries; mouse and keyboard open
  disclosures. Public Home/About/FAQ pages have no horizontal overflow at 390 px;
  journey cards use one column at 390 px and two at 1280 px.
- Privacy alias, canonical URL, 13 sections, date and cookie section verified.
  Cookie links work across pages, on direct URLs and after reload. The shared
  scroll restoration now respects fragments; a small page hook handles lazy-page
  mounting. Viewport override was reset after testing.
- Diff check passes. TypeScript build still reports existing project errors;
  Home/About/HowItWorks/FAQ/PrivacyPolicy had no reported diagnostics in the check.

Browser used the local frontend without a production backend. Dynamic founders,
live statistics, authenticated uploads/CRUD, email/calls and production retention
were not exercised. Contact form delivery and verified published contact settings
remain Phase 17; this policy does not claim that placeholder form sends messages.
Broader authenticated/mobile/live regression remains Phase 26.
