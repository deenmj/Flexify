# Phase 27 — full repository search and cleanup

Search date: 2026-12-10.

Searched the full repository (excluding `.git`, `node_modules`, `dist`, lockfiles and binary assets) for: `KYC`, `kyc`, `isKycVerified`, `verifyKyc`, `approveKyc`, `rejectKyc`, `pricing`, `plan`, `plans`, `subscription`, `subscriptions`, `STANDARD`, `PRO`, `PREMIUM`, `premium`, `commission`, `commissionRate`, `bank`, `bankDetails`, `bankAccount`, `accountNumber`, `PayHere`, `payhere`, `merchant_id`, `payment webhook`, plus secondary symbols (`badge-premium`, `pro-badge`, `ownerType`, `verificationStatus`, `gracePeriod`, `SubscriptionManagement`).

## Classification of remaining matches

### A — Obsolete functionality / artifacts removed
- `flexify-app/src/pages/Explore.css`: removed dead `.badge-premium` and `@keyframes pulse-premium` rules.
- `flexify-app/src/pages/Profile.css`: removed dead `.pro-badge` rule and updated `/* Edit & Pro Features */` comment to `/* Profile Editing Styles */`.
- `flexify-app/src/pages/StaffDashboard.tsx`: updated unreachable `tab === 'users'` stats bar (leftover from removed KYC pending-users tab) to `tab === 'vehicles'`.
- Removed obsolete root helper scripts (`update_app.js`, `update_app2.js`, `update_app_guides.js`, `update_app_tsx.js`, two of which referenced deleted `VerifyUser`/`/verify`) and stale lint/tsc output dumps (`flexify-app/lint_output.txt` referencing deleted `SubscriptionManagement.tsx`, `final_lint.txt`, `lint2.txt`, `lint3.txt`, `tsc_output.txt`).

### B — Legitimate retained usage
- `backend/controllers/vehicleController.js`: explanatory comments confirming no plan gate on rental publishing/visibility.
- `backend/tests/marketplace-cleanup.test.js` & `backend/tests/phase26-full-flows.test.js`: negative regression tests ensuring removed endpoints return 404 and historical fields never serialize.
- `flexify-app/src/pages/FAQ.tsx`: factual FAQ entry confirming Rentify does not charge subscription fees (required by Phase 14).
- `flexify-app/src/pages/EditVehicle.tsx`, `VehicleDetail.tsx`, `VehicleDetail.css`, `VehicleSaleDetails.tsx`: vehicle daily/weekly/monthly rental pricing and sale asking-price UI (not platform subscription plans).
- `flexify-app/src/data/guides.ts`: general English usage of "plan" / "plans" (trip planning and vehicle handover planning).
- `flexify-app/src/index.css`, `Contact.tsx`, `Help.tsx`, `Profile.tsx`: generic `.premium-back-btn` styling class name.
- `flexify-app/src/pages/Dashboard.css`, `ListVehicle.tsx`, `backend/scripts/seed_test_accounts.js`: generic comments ("FLEXIFY STANDARD", "Standard for most browsers", "Standard User").

### C — Documentation
- Cleanup audit and phase logs remain in `docs/rentify-cleanup/` as historical delivery evidence.
