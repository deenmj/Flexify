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
| 26–29 | Pending | Testing, final cleanup, hosting configuration and final verification |

Current verification: 77 isolated API/model/helper tests pass; 80 backend JavaScript
files pass syntax checks; frontend production build passes; changed diff has no
whitespace errors. The large vendor-chunk warning remains. Existing baseline
TypeScript failures are not claimed fixed.

Application cleanup does not prove live database/UI/end-to-end behavior. Tests use
model doubles, no production connection and no third-party writes. Physical
retention/purge of old database fields and cloud documents has not been run.
Record that as a separate backed-up deployment operation. Full authenticated,
upload, email and mobile regression remains in the later testing phases.

Existing dashboard layouts, sale/rental management, user administration, wishlists,
analytics, founders/content, work-email preferences and maintenance settings remain
in source. Removed historical reports/scripts remain recoverable in Git history.

Phases 6–10 remove obsolete gateway configuration/receipt storage, correct stale
payment copy, repair sale/rental editing and contacts, and restore admin booking,
sales-access and feedback flows. Existing dashboard layouts remain. Contact and
founder editing stays with Super Admin; Admin retains read access and maintenance
management. The social settings editor was subsequently completed in Phase 18. Full phase evidence is in the corresponding phase documents.

Phases 11–15 update factual public copy and About, publish four user journeys,
replace FAQ with 16 matching disclosure/schema answers, and publish an actual
application-based Privacy Policy at /privacy-policy. The /privacy alias redirects;
cookie/privacy and journey anchors are supported. Browser checks cover public
rendering at 390 px and desktop 1280 px, FAQ mouse/keyboard interaction, privacy
canonical/redirect and cross-page/direct/reloaded fragment navigation. API-backed
founders/statistics, authenticated CRUD, uploads and email were not exercised in
that browser run; no production service/data writes were made. Contact form,
terms, social links and SEO were subsequently completed in Phases 16–20.

Phases 16–20 publish dated Terms, connect the validated Contact form to Brevo,
add Super Admin social settings, publish nine useful guide articles and repair
public metadata/private noindex behavior. Local fixture browser tests verify form
failure/success, social save/reload/footer/clear, all article routes, representative
listing metadata, missing listings and mobile information pages. Tests never send
real email or change production settings. Live email needs a real configured
support inbox and Brevo sender/key. SEO remains JavaScript-rendered, with generic
HTML fallback metadata; HTTP status/prerendering and production crawler behavior
are not certified. Sitemap/robots were subsequently completed in Phases 21–22. AdSense preparation
and future configuration are documented in Phases 23–24; no ads or submission are
enabled. Phase 25 fixes auth/socket/upload/email security findings, removes tracked
private environment configuration and updates dependencies. Both full npm audits
report zero advisories. Live tests, hosting configuration, review/rotation of any
real historical credentials and final deployment verification remain later work.
