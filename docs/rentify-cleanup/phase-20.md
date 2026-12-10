# Phase 20 — public metadata and private indexing

Completed: 2026-12-10.

Audited the Home, rental browse/detail, sale browse/detail, Guides/index/article,
About, FAQ, How It Works, Contact, Privacy, Terms and Help routes. Public pages
render unique titles/descriptions, one H1, section headings, canonical URLs,
Open Graph and internal links. Buy/Help lacked metadata; these now have it.
Home canonical is /home, the actual public destination of the role-aware root.

## Repairs

- React Helmet Async 3 uses React 19 native head hoisting. Static fallback tags
  were duplicating page metadata. Marked fallback tags are removed once before
  React starts; exactly one rendered description/title/Open Graph set remains.
  Generic fallback metadata remains for requests that do not execute JavaScript.
- Shared SEO forces noindex on sign-in/registration/reset callbacks, account,
  listing editors, dashboards and admin/staff routes. A route fallback covers
  private pages without their own SEO, without duplicating existing page SEO.
- Added Vercel X-Robots-Tag headers for private route prefixes and API paths;
  Express adds the same noindex header to /api responses before maintenance/routes.
  This indexing control does not replace authentication or permissions.
- Loading/error listing views no longer inherit unrelated page metadata; missing
  listings and unknown pages render noindex with a meaningful H1. Hidden rentals
  and sold sale detail records are noindex. Requests reset old listing metadata
  and ignore late responses when the route changes.
- Removed the invented 90-day rental-price validity and rating markup that was
  not displayed on the page. Added sale listing image/product metadata from the
  actual record. JSON-LD strings escape script-closing characters without losing
  the original data when parsed.
- Replaced missing /og-image.png and /logo.png references with the existing
  favicon asset; removed unsupported image dimensions and the dummy Search Console
  verification token. No verification token or social URL was invented.
- Enabled normal browser zoom and improved detail/contact section headings.

## Verification

- 56 isolated API/model/helper tests pass. New tests cover private versus public
  route classification, JSON-LD script escaping and API noindex HTTP headers.
- All 73 backend JavaScript files pass syntax checks; final frontend build and
  diff checks pass. Existing project TypeScript errors remain; new Terms,
  Contact, Guides, GuideDetail, social editor and SEO components had no reported
  errors in the scoped diagnostic review. Existing unused imports in old detail
  pages are not claimed fixed.
- Browser: all public page types render unique metadata, one description, one
  H1, canonical and Open Graph. All nine article routes were checked. Synthetic
  rental/sale records verify dynamic detail metadata and canonical IDs; unavailable
  rental, reset, profile and CEO pages verify noindex. Contact/social tests use an
  isolated in-memory backend; nothing is published to a real social account.
- Mobile 390 px: guide comparison article, Contact and Terms have no horizontal
  overflow. The viewport override was reset after testing.

Guidance consulted: [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics),
[noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing),
[structured data](https://developers.google.com/search/docs/appearance/structured-data/sd-policies),
and [Vercel headers](https://vercel.com/docs/project-configuration/vercel-json#headers).
The installed React Helmet 3 dispatcher was inspected to confirm its actual
React 19 behavior; fallback handling was validated in the browser.

## Limits

This remains a JavaScript-rendered SPA. The generic raw HTML fallback is not
per-listing server rendering; non-JavaScript social previews may remain generic.
Unknown SPA paths may still receive hosting's HTTP 200 fallback despite showing
noindex/not-found after render. Production crawler behavior, rich results or
index removal is not guaranteed. Vercel headers require deployment of this config;
backend headers require the corresponding backend deployment. Sitemap/robots
alignment remains Phases 21–22, and live deployment/browser regression remains
Phase 26/29. No production data, hosting dashboard or credentials were changed.
