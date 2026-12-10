# Phase 3 — plans and subscription removal

Completed: 2026-12-10.

- Removed plan schema, expiry/grace-period/listing gates, owner plan initialization,
  staff promotion grants, manual admin renewal endpoint, cron/migration scripts,
  reminder/expiry emails and obsolete client plan/payment helpers.
- Rental publication is free regardless of historical plan status. Search filters
  eligible owners by active account status, retaining blocked/deleted exclusions.
- Kept rental daily/weekly/monthly prices, driver charges, kilometre limits and
  sale asking prices. Related pricing-card/tier CSS and ordinary uses of Standard
  are legitimate vehicle/UI descriptions, not paid account plans.
- Removed dead payment polling/approval handlers tied to old plans while keeping
  account management, sales-access approvals and staff sale workflows intact.
- No subscription-specific environment keys were found; PAYHERE_* remains for
  the separately scoped Phase 6. No environment secrets were printed or changed.

## Verification

The isolated suite now also tests administrator access to the removed renewal
endpoint (404), rental creation with an expired historical plan, preservation of
owner-set rental/driver/km rates, and public search filters without plan fields.
Earlier seller CRUD/authorization tests remain included. Frontend production
build, backend syntax and patch whitespace are checked before delivery.

No production database was contacted. Historical plan fields are ignored by
runtime and excluded from current account output; physical data purging is a
separate backed-up deployment operation. Existing unrelated TypeScript failures
and the large frontend vendor-chunk warning remain documented in Phase 1.
