# Phase 17 — working Contact form

Completed: 2026-12-10.

POST /api/contact validates name, email, subject and message, limits repeat
submissions, escapes message HTML and sends only to the configured contact inbox
through the existing Brevo adapter. Visitor email is replyTo, not the sender.
Provider/configuration failures return errors; success means provider acceptance,
not a promise that a person has read it. Brevo needs a configured sender and API
key; no email address is invented.

The existing Contact layout and Super Admin edit modal remain. The form adds
Subject, accessible labels, sending state, an honest success message, and keeps
text on error. Missing public contacts are empty/hidden; the API no longer returns
sample phone/address/email defaults. Validated contact editing remains Super Admin
only. Privacy now discloses the form's actual email flow.

Verification: 52 isolated tests pass (45 prior plus 7 new). New coverage includes
validation/header/recipient injection, escaping, configuration/provider/database
failure, rate limits, contact settings permissions/persistence and mocked Brevo
payload/rejection. Frontend build and diff check pass. Local browser fixture tests
use in-memory settings and a captured email transport, never production delivery.

Real sending requires the deployment's existing Brevo credentials and a real
support email saved by Super Admin. No live email or production settings were
changed. The local-only fixture under tests/fixtures is not mounted by server.js.
