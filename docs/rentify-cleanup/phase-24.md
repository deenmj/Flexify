# Phase 24 — future AdSense integration

No publisher ID was supplied. No ad script, publisher ID, ad unit, ads.txt seller
entry or automatic submission is installed.

Reserved future configuration location: the frontend hosting project's environment
settings, key VITE_ADSENSE_CLIENT. Leave it unset now. Once the owner supplies their
real ca-pub identifier, a separately reviewed change must validate it, add the
Google script once, define placements outside account/admin/error screens, update
privacy/consent behavior as applicable and add only the owner's supplied ads.txt
record. Setting the reserved variable alone deliberately does not activate ads.
Do not put service secrets in VITE_ variables; those are public build values.
