# Phase 5 — obsolete bank-detail removal

Completed: 2026-12-10.

- Removed BankDetailsData/bankDetailsApi and both Admin/Super Admin bank sections,
  menu entries, fetch effects, save handlers, state and form fields.
- Old or invalid dashboard tab query values fall back to the overview. Kept users,
  roles/status, rental management, bookings, audit log, inquiry analytics, contact
  settings, founders, maintenance, staff management and other legitimate screens.
- Source inspection found no mounted bank routes, bank model, or active backend
  bank configuration. Therefore no unrelated backend route/model was deleted.
- Environment-key inspection found no bank-specific variables to remove. Existing
  environment values remain private and unchanged. PayHere is Phase 6.
- Current User/Staff/VehicleSale serialization rejects unknown historical bank
  fields; no bank detail is rendered publicly by these removed forms/helpers.
- Remaining About text 'Bank-Grade Security' describes a security claim, not an
  account-management system. It is recorded for factual-content review in Phase 12.

## Verification

The isolated suite has 14 passing tests, including GET/PATCH requests to obsolete
bank paths returning 404 and old bank fields being absent from User, Staff and
VehicleSale output. Earlier seller permission/CRUD, plan-free rental and commission
tests remain included. Production build, backend syntax and diff checks run before
delivery. These tests do not contact the production database or third-party APIs.

Physical deletion of historical database fields/cloud assets has not been run;
that requires a backed-up deployment data cleanup. Frontend TypeScript issues
documented in Phase 1 and the large vendor-chunk warning remain. Phases 6–29 are
not represented as complete by this delivery.
