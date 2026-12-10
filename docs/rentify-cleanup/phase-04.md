# Phase 4 — commission removal

Completed: 2026-12-10.

- Removed commissionRate from the sale schema, create/update payload handling and
  AddVehicleSale. Removed platform-profit calculation when a sale is marked sold.
- Retained asking price, negotiability, final negotiated price, listing status,
  staff/private owner details, copying listings and sale CRUD.
- Removed fake Super Admin financial endpoint/navigation/cards and commission
  configuration; preserved staff management, maintenance and other platform settings.
- Removed staff commission/profit widgets and columns; kept the Sold Listings
  table and final-price form. Removed zero/fake platform earnings metrics from
  Admin/Super Admin while retaining bookings, users, vehicles and contact analytics.
- Corrected the FAQ fee claim and deleted the obsolete one-off sale patch script.
- Sale serialization strips historical fields not in the current schema, preventing
  old commission/profit fields from leaking through old records.

## Verification

The isolated suite adds tests for historical commission-field exclusion, preservation
of asking/agreed prices and private owner-management data, sold-status updates
without profit calculation, and a 404 from the removed financial endpoint. Earlier
seller ownership and rental plan-removal tests continue to pass. Production build,
backend syntax and whitespace checks run before delivery.

No production data was changed. Historical fields in MongoDB require a separately
backed-up purge if physical deletion is required. Existing unrelated TypeScript
errors and the frontend vendor-size warning remain outside this phase.
