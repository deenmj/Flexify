# Phase 28 — environment and deployment configuration audit

Audit date: 2026-12-10. No secret values are printed or committed.

## Environment variables verified

- **Backend runtime variables referenced in code**: `PORT`, `NODE_ENV`, `FRONTEND_URL`, `BACKEND_URL`, `ALLOWED_ORIGINS`, `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`.
- **`backend/.env.example`**: matches all 16 active runtime variables with no PayHere, KYC, subscription, commission or bank-detail variables.
- **Untracked local `backend/.env`**: inspected key names only; contains zero PayHere/KYC/subscription/commission/bank variables. Legacy `EMAIL_USER`/`EMAIL_PASS` SMTP keys in that untracked local file are unused by the Brevo REST email client and can be replaced locally with `BREVO_*` keys by the owner.
- **Frontend runtime variables referenced in code**: `VITE_API_URL` (backend origin without trailing `/api`, e.g., `http://localhost:5000` in dev and `https://api.rentify.lk` in production).
- **`flexify-app/.env.example`**: created template documenting `VITE_API_URL` and the commented reserved `VITE_ADSENSE_CLIENT` placeholder (unset; no ads active per Phase 24).
- **`.gitignore`**: ignores `.env`, `.env.local`, and `.env.*` while allowing `.env.example`.

## Deployment configuration & Vercel fix

- **Confirmed Vercel deployment failure (`dpl_Fw55v5rTE2CJejavhFR94oKbFyFK`)**: Vercel auto-detected `flexify-app/pnpm-lock.yaml` using `pnpm@10.x` with `--frozen-lockfile` and exited with `ERR_PNPM_OUTDATED_LOCKFILE` because `package.json` updated `vite` from `^5.4.21` to `^6.4.6` in Phase 25 without updating `pnpm-lock.yaml`.
- **Fix implemented**:
  - Added `"pnpm": { "overrides": { "ws": "^8.23.2" }, "onlyBuiltDependencies": ["esbuild"] }` to `flexify-app/package.json`.
  - Regenerated `flexify-app/pnpm-lock.yaml` with `pnpm v10.34.9` (resolving `vite@6.4.6` and `ws@8.23.2`).
  - Verified `npx --yes pnpm@10 install --frozen-lockfile --lockfile-only` exits `0`.
- **Serverless OG helper (`flexify-app/api/og.js`)**: normalized `VITE_API_URL` optional `/api` suffix and escaped injected HTML/attribute values.
- **Owner follow-up**: rotate any real historical credentials previously present in Git history; confirm hosting environment variables on Railway (backend) and Vercel (frontend).
