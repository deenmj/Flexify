# Phase 13 — How It Works

Completed: 2026-12-10.

Mounted /how-it-works as a public page, with metadata, four complete ordered
journeys (renters, rental owners, buyers, sellers), jump links and real browse/list
actions. Navbar, Footer and Help link to it. Describes direct arrangements and
does not promise booking, payment collection or insurance.

Aligned listing navigation with the existing API: all signed-in roles can reach
their own rental/sale listing screens. Ordinary sale creation remains free and
does not need the separate approved sale-management workspace. Retained that
workspace/access-request feature with distinct labels. Backend ownership and
moderation permissions remain unchanged.

Verification: production frontend build, route/navigation inspection and diff
check before delivery. Browser checks are recorded in the batch validation. No
production listing or account was created; authenticated upload/CRUD remains
covered by the prior isolated API tests and later full regression phase.
