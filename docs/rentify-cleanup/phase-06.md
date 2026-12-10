# Phase 6 — obsolete gateway removal

Completed: 2026-12-10.

The old subscription gateway client was removed with Phase 3. The current server
mounts no owner-payment/gateway routes; no gateway SDK, webhook controller, button
or gateway model remains in runtime source. Removed all six PAYHERE_* keys from
the tracked .env.example and ignored local backend/.env. No secret values were
printed. The local environment is not included in Git commits. No payment provider
dashboard or hosted deployment configuration was modified.

Added regression requests proving old gateway initiation, subscription initiation
and notify paths return 404 in the isolated route harness. All 16 API/model tests
pass. Review of server.js confirms those groups are also not mounted in production.
No rental or vehicle-sale route was removed. Deployment owners should remove any
obsolete provider keys still stored in their hosting settings; current code no
longer reads them. Historical Git revisions are not rewritten.
