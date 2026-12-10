# Phase 25 — application security review

Reviewed HTTP authentication/role gates, Socket.IO authentication, sale/rental
ownership checks, multipart uploads, contact/auth inputs, account serialization,
removed routes and tracked configuration. Existing regression tests cover denied
cross-account sale/rental edits/deletes, administrator/staff permissions, removed
systems returning 404 and exclusion of account secrets.

Implemented:

- Socket connections reject blocked and deleted accounts, matching HTTP protection.
  Local and Google login also reject deleted accounts.
- Signup email correction requires the signup password before changing the address.
  The existing signup UI passes its in-memory password; it is not added to storage.
  Authentication inputs reject object selectors and malformed email/code/password
  values. OTP uses cryptographic randomness; absent/expired codes fail closed.
  Signup, resend and verification endpoints have additional IP rate limits.
- Profile, rental/sale and founder uploads accept only JPEG/PNG/WebP. Cloudinary
  decodes and restricts image formats. Founder uploads additionally check buffer
  signatures, count/field limits and Super Admin authorization before multipart
  parsing. Removed the unused local avatar upload setup.
- Notification HTML escapes user text and URL attribute delimiters.
- Removed backend/.env.development from tracking, preserving the local file.
  Ignore all private .env variants, keeping .env.example available. The backend
  example now documents actual Brevo/Cloudinary configuration without credentials.
  A limited credential-pattern scan of 172 tracked text files found no matches;
  this is not a guarantee that history or all secret formats are clean.

Dependency audit and compatibility:

- Updated lockfiles and patched compatible dependencies. Cloudinary is now 2.11.0;
  the old storage adapter's Cloudinary 1 peer dependency was replaced with a small
  stream adapter using the current SDK and Multer storage contract. Tests cover
  success, provider/input failures, late-success cleanup and removal failure.
- Mongoose 9.13.4 includes the patched MongoDB driver. Converted both password
  pre-save hooks to promise middleware. Actual model save calls with doubled
  collection writes verify initial hashing, unchanged-hash preservation and
  changed-password hashing for User and Staff. No database was contacted.
- Backend requires Node >=20.19.0. Development reload uses native node --watch
  instead of the vulnerable nodemon development dependency tree.
- Frontend Vite 6.4.6 keeps the existing compatible React plugin. A ws 8.23.2
  override patches the constrained Socket.IO client dependency. Both full npm
  audits (including development dependencies) report zero advisories at this run.

Validation: 77 tests pass, 80 backend JavaScript files pass syntax checking,
frontend production build passes and git diff --check passes. The existing large
vendor-chunk warning and baseline TypeScript errors remain. Tests use local HTTP,
model/collection doubles and mocked email/cloud transports. They do not certify
live MongoDB, real Cloudinary/Brevo delivery or hosted authentication.

Deployment follow-up (Phases 26–29): confirm hosting Node version and install the
new lockfiles; exercise authenticated journeys and real upload/email configuration
in a controlled environment. IP limits use per-process memory and the existing
single-proxy setting; deployment must validate proxy/IP behavior. Existing socket
sessions are checked at connection time. Rate-limit persistence, live account
revocation and a penetration test are not claimed.

The previously tracked development file contains credential fields. Removing it
from the current tree does not remove Git history or revoke credentials. The owner
must review historical values and rotate any real credentials used there. No
credential values were printed, no Git history rewritten and no live secrets changed.

References:
- https://mongoosejs.com/docs/migrating_to_9.html
- https://cloudinary.com/documentation/node_integration
- https://github.com/expressjs/multer/blob/main/StorageEngine.md
