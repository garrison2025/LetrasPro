# Postlaunch quality audit — 2026-12-14

- Pin isolated browser QA to Ubuntu 24.04; previous runner 26.04 unsupported by pinned Playwright. Branch-scoped, advisory. Record 96 route/viewports, logo decode, first-result position, clipboard and host redirect chains.
- Remove article click-to-copy and embedded tooltip from selectable Unicode. Explicit copy remains. Show per-output grapheme and UTF-16 lengths. Instagram reference is not an acceptance test.
- Favorites filter on each generator, scoped to available styles. Keep invisible manual field synchronized with quantity. Compact mobile editor and collapse symbols; update PNG brand colors.
- Revalidate static brand asset cache headers and check waiting worker on visibility/online. Retain explicit activation to protect drafts. Network-first precache redesign remains open.
- Live release, GSC-selected canonical/index status, field CWV, ads, backlinks, competitor evidence and detailed static SEO warnings remain open. Preserve existing URLs, metadata, tools, ads and dependencies.

## Follow-up
- Add native WhatsApp formatting panel for three explicit markers, copyable raw syntax, no platform compatibility promises. Add Free Fire quick frame selection using the existing engine.
- Print actual static SEO findings in existing advisory job logs. Fix browser QA first-result probe to avoid waiting on non-generator pages. No new gate or dependency.

## Verified Chromium and SEO findings (run 49194576235 / 49194576239)
- 89/96 viewport checks passed; 7 failures from horizontal overflow across five distinct pages. 1440:32/32; 390:30/32; 320:27/32. All returned 200 in local build; no reported JS errors; logo decoded. Two real clipboard checks passed after NFC normalization. Fix responsive article tables and legal-page wrapping, then rerun. Do not hide document overflow globally.
- Domain probes from GitHub runner: apex 403, www 301 to apex then 403, bare pages.dev 200 with apex canonical (no permanent redirect), historical preview 200 with X-Robots-Tag:noindex. Need Cloudflare firewall event and custom-domain evidence; does not establish Googlebot blocking. Do not relax protection indiscriminately or redirect preview aliases.
- Static findings all concern /404.html: DESCRIPTION_MISSING, CANONICAL_COUNT, NOINDEX, ORPHAN_PAGE and SITEMAP_PAGE_NOT_LISTED (info). Expected non-indexable error page. No substantive warnings on the 32 content routes. Preserve real 404, noindex and sitemap exclusion; no shared auditor modification just to get zero warnings.
- Add overflow element details and screenshots even at 320px; record Cloudflare response headers and title for diagnosis. PWA navigation redesign, live field performance, GSC and historical backlink evidence remain open.

## PWA and production follow-up
- Bot Fight Mode disabled by site owner; 10:05 UTC+8 rerun 49194966602 confirms apex 200, www 301 then 200, correct canonical and deployed 4a7175388831. No evidence of Googlebot-specific blocking; do not attribute search decline to this setting alone. Bare pages.dev redirect is optional per owner; preview noindex verified.
- PR 50 merged at 7ed9500; main CI passed. New branch tests exact route network-only navigation with an offline precached alias and Workbox fallback, preserving assets, 404 and manual update activation. Run real installed-worker tests (including fresh network HTML and cold offline deep links) and live HTTP checks for all 32 pages + 3 missing routes. Read production crawl files, ads.txt and release. No new runtime service or recurring scheduled task. Do not release the new worker until offline/online behavior is verified.

- PR 51 first CI: typecheck and unit tests passed; final worker generation failed because Workbox generateSW accepts networkTimeoutSeconds only for NetworkFirst. Removed that option to keep NetworkOnly with exact precache fallback, rather than introduce a second runtime HTML cache. Slow online requests may wait for network failure before offline fallback; no fixed eight-second timeout is promised. Bound real worker readiness probe to 60s and suppress third-party requests in isolated browser QA. Production was not changed.

## Theme/export follow-up
- PR 51 verified online fresh HTML, three cold offline deep links and unknown URL handling; 96/96 browser checks. Live 32 content + 3 404 probes all passed, robots/sitemap/version/ads.txt readable and release 7ed9500a820b confirmed. Merged at a70a8bd; main CI passed. Latest production release must be checked separately.
- Align first paint, browser theme-color and hydrated theme to editorial cream/ink. Improve dark focus ring, copy success feedback, export icon and reduced motion; PNG download anchor attaches for compatibility while output remains intentionally light editorial design (independent of UI theme). Add 32 real dark-mode checks, theme persistence, clipboard and actual PNG signature/dimensions, screenshots, and rerun live release/HTTP checks. No new scheduled jobs or dependencies. Actual user CWV requires field data; existing optional diagnostics documented separately, not enabled by this change.
