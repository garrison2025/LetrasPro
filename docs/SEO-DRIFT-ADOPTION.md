# Shared SEO Drift adoption

Reuse the existing production static build and specialist tests. Production domain https://conversordeletrasbonitas.org matched by the 2026-12-13 private Cloudflare Pages portfolio snapshot. Explicit flat-html route layout follows prerender.mjs. No new runtime dependency, network crawl, schedule, release gate, or indexing policy. Existing tests and scripts/fixtures/seo-baseline.json remain unchanged. Review real output before accepting a shared baseline.

Upstream audit blob df1b9ca189e7c0e6e94a0c0c7336e5dfb5629e7d; comparator blob c3f0305f0f68032219d16366d10373f8d3d65ca0.

## Reviewed baseline

Accepted actual build evidence from job 151297161906, commit ec1d39aa8c1920cbccb20dfe0b5a85cf45b95c23. 33 built HTML pages; zero errors, 4 warnings and 1 info items, all on the existing noindexed 404 template. Source audit blob 4432d915b48ae6258ec9134647effe2449167e19; saved report retains all original fields. Static evidence only, not live HTTP or indexing. Temporary evidence output removed; existing advisory comparison now uses the retained baseline.
