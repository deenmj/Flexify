# Phase 18 — dynamic social links

Completed: 2026-12-10.

Added persisted GET/PUT /api/settings/social settings using the existing Settings
model. Only Super Admin can write. Exact platform hosts, HTTPS, profile paths and
lengths are validated; credentials, nonstandard ports, script URLs and foreign or
lookalike domains are rejected. Empty values are supported. Invalid legacy values
are filtered from public output.

Super Admin Site Settings has an accessible four-field editor. Footer loads
Facebook, Instagram, X/Twitter and LinkedIn URLs dynamically, opens valid links
with safe rel attributes and hides empty/failing settings. All old '#' social
placeholders are removed; no profile URL was invented or saved to production.

Validation: API role/persistence/clear/invalid-input tests, frontend build and
local browser save/reload/footer/hide tests. Tests use in-memory settings and
synthetic profile paths without navigating to third-party sites. No live social
account or production setting changed.
