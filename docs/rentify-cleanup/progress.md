# Rentify cleanup progress

Updated: 2026-12-10.

| Phase | Application work | Evidence |
| --- | --- | --- |
| 1 — Inspection | Complete | phase-01-audit.md; PR #74 |
| 2 — Identity removal | Complete | phase-02.md; PR #75; removed endpoints/account-output/seller CRUD tests |
| 3 — Plans/subscriptions | Complete | phase-03.md; PR #76; expired-plan rental/public-search tests |
| 4 — Commissions | Complete | phase-04.md; PR #77; sale-price/serialization/status tests |
| 5 — Bank details | Complete | phase-05.md; PR #78; old-endpoint and private-output tests |
| 6 — Gateway cleanup | Complete | phase-06.md; PR #80 |
| 7 — Payment audit | Complete | phase-07.md; PR #81 |
| 8 — Sales regression | Complete | phase-08.md; PR #82 |
| 9 — Rental regression | Complete | phase-09.md; PR #83 |
| 10 — Admin cleanup | Complete | phase-10.md; role/CRUD/settings/audit tests |
| 11 — Public content | Complete | phase-11.md; PR #85 |
| 12 — About | Complete | phase-12.md; PR #86 |
| 13 — How It Works | Complete | phase-13.md; PR #87 |
| 14 — FAQ | Complete | phase-14.md; PR #88 |
| 15 — Privacy | Complete | phase-15.md; data-flow review and browser checks |
| 16 — Terms | Complete | phase-16.md; PR #90 |
| 17 — Contact | Complete | phase-17.md; PR #91; API/Brevo/browser fixture checks |
| 18 — Social settings | Complete | phase-18.md; PR #92; role/persistence/footer checks |
| 19 — Guides | Complete | phase-19.md; PR #93; nine article routes |
| 20 — SEO | Complete | phase-20.md; public/private metadata and API header checks |
| 21 — Sitemap | Complete | phase-21.md; public routes, guides, eligible listings and XML tests |
| 22 — Robots | Complete | phase-22.md; private route exclusions and sitemap URL |
| 23 — AdSense preparation | Complete (application preparation) | phase-23.md; live owner checks remain |
| 24 — AdSense configuration | Complete (no publisher ID supplied) | phase-24.md; future configuration documented; no ads enabled |
| 25 — Security review/fixes | Complete (application review) | phase-25.md; auth, sockets, uploads, HTML, secrets and dependency audit |
| 26 — Full test | Complete (isolated API + local browser fixture) | phase-26.md; 83 backend tests + local browser route/auth/dashboard checks |
| 27 — Full code search | Complete | phase-27.md; dead CSS/scripts/lint dumps removed; remaining matches classified |
| 28 — Environment | Complete | phase-28.md; env templates verified; Vercel pnpm@10 lockfile mismatch fixed |
| 29 — Build | Complete | phase-29.md; 0 TypeScript errors (`tsc -b`), `vite build` pass, 0 audit advisories |

Current verification: 83 isolated API/model/helper/static tests pass; 81 backend and
serverless JS/MJS files pass syntax checks; frontend TypeScript check (`tsc -b`) passes
with zero errors; frontend production build (`vite build`) passes; `pnpm@10` frozen
lockfile verification passes; both full `npm audit` checks report zero vulnerabilities;
local fixture browser checks verify public pages, Explore navigation fix, login, profile,
rental/sales dashboard and Super Admin settings without runtime errors. Post-review fixes
also enforce Sales Management Access approval before unlocking List for Sale (UI + API),
delete Cloudinary images alongside MongoDB records when deleting/editing sale and rental
listings, and fix standalone `radius=10` query handling on `/explore`.

Remaining external/live limits: automated tests and local browser checks use model,
collection, email and cloud doubles rather than live MongoDB, Cloudinary, Brevo or Google
OAuth. Physical purge/retention of historical database fields and cloud files, rotation of
any real credentials from Git history, live Railway/Vercel post-push verification, real
Brevo/Cloudinary production checks, and future AdSense setup (once a real publisher ID is
supplied) remain owner/deployment responsibilities.
