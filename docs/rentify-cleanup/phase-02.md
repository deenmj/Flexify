# Phase 2 — identity-system removal

Completed: 2026-12-10. Scope: application code, routes, uploads, notifications,
account output, stale operational scripts and documentation.

- Removed identity review endpoints/controller code, unused verification gates,
  schema definitions, badges, owner verification controls, staff document-review
  modal/checklist, reset email and identity storage.
- Retained existing dashboard layouts, wishlists, contact analytics, role/status
  management, rental/sale management, make/model/review moderation, founders,
  contact settings, maintenance and work-email preferences.
- Preserved local/Google login and email OTP verification. Kept the separate
  sales-access request workflow; publishing sale APIs no longer import identity
  verification middleware. Sellers do not need identity documents.
- Renamed public identity-based statistics to active user/owner counts and removed
  misleading identity claims from affected public copy.
- Added an allowlist for account responses, including lean admin queries and
  hydrated/populated account serialization, so historical fields and auth secrets
  do not reappear in API output.
- Removed the automatic startup migration that rewrote accounts and dropped the
  staff collection. Normal connection now performs no data migration.
- Removed obsolete identity documentation and one-off patch scripts. Their prior
  content remains recoverable in Git history. The image optimizer still supports
  legitimate rental photos; only its identity-document path was removed.

## Verification

Six isolated API/model tests pass: authenticated old endpoints return 404;
historical/private fields are absent from account output; email verification and
wishlists remain; ordinary sellers can create/update/sell/delete; other users
cannot mutate their listings; anonymous creation remains unauthorized.

Tests use model doubles and an ephemeral local HTTP server. They do not connect
to MongoDB, send email or upload files. Frontend production build and backend
syntax checks are run before delivery. Existing unrelated TypeScript failures
from Phase 1 are not represented as fixed.

No production data or cloud assets were deleted. Removing application code does
not physically erase historical MongoDB fields or previously uploaded documents;
backed-up production retention/purge work remains a deployment operation. Such
data is excluded from current account API output. Source occurrences in tests
and these audit records are intentional evidence, not enabled functionality.
