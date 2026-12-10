# Phase 21 — sitemap

Corrected rental status to active; include canonical public pages, all nine guides
and available/new sale pages. Account-status filters exclude blocked/deleted
owners and sellers. Private paths, sold/hidden/deleted listings are excluded.
XML is escaped; lastmod uses actual record dates. Oversized maps fail explicitly
rather than emit invalid XML. The existing /sitemap.xml hosting rewrite remains.
Tests cover generated content and actual route query filters with model doubles.
Production DB and crawler submission are not used.
