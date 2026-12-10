# Phase 10 — targeted admin cleanup

Completed: 2026-12-10.

Inspected Admin, Super Admin and Staff dashboards, their API helpers and mounted
routes. Earlier phases removed identity approvals/status, platform plans,
subscriptions, commissions, bank details and gateway management. These controls
do not remain in the inspected dashboard/runtime sources. Vehicle rental/sale
prices and direct-party arrangements remain legitimate marketplace information.

Preserved the dashboard layouts, user/profile/role/status management, rental CRUD,
sale moderation, make/model/review moderation, notification-email preferences,
contact analytics, feedback, founders and maintenance settings.

Repairs made during this inspection:

- Admin and Super Admin now fetch retained booking history. Added the missing
  API helpers for history/cancellation and persist the cancellation reason.
- Added Vehicle Sales navigation to the existing sale-management screen in both
  desktop/mobile menus; fixed an undefined account ID in List Vehicle for User.
- Mounted the existing protected sales-access switch route. This access flag is
  separate from removed identity/payment controls.
- Restored the missing Staff feedback-delete handler, with confirmation/error
  handling and list refresh. Feedback moderation accepts the staff/admin roles
  that have feedback UI;
  ordinary users remain denied. Fetch failures receive an explicit server error.
- Empty marketplace statistics no longer crash the overview.
- Admin cannot alter a higher privilege account's profile/status; role protection
  is retained. UI action availability follows this restriction.
- Contact/founder editing stays Super Admin only. Admin shows these settings as
  read-only instead of offering controls that always fail authorization.
- Removed an unused settings endpoint/helper that returned success without saving.
  The real persisted contact, founder and maintenance routes remain.
- Audit schema accepts the current administrative actions and Admin actions are
  logged. New records reference the actor/target account collection correctly;
  booking/vehicle actions retain their resource IDs instead of treating them as
  user IDs. Existing historical records are not rewritten.
- Active subadmins can use moderation during maintenance; blocked/deleted staff
  cannot bypass the maintenance guard.

Verification: 45 isolated API/model/helper tests pass, frontend production build
passes, all 65 backend JavaScript files pass syntax checks, and diff check passes.
The added tests exercise empty statistics, admin authorization, retained booking
history/cancellation, sales access, all feedback roles, protected account edits,
regular-account profile/role updates, persisted contact/founder/maintenance
settings, maintenance bypass and audit records.

Tests use model doubles/local HTTP with no production DB or external writes.
Live browser/mobile, upload and email checks remain Phase 26. Existing baseline
TypeScript issues and the large vendor chunk are not claimed fixed. Social media
settings are not yet implemented; their dedicated Phase 18 remains pending.
