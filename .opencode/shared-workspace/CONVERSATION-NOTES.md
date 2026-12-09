# MyToolX Conversation and Decision Notes

Updated: 2026-12-09

## Objective
Complete the MyToolX technical audit, with SEO, Google indexing, crawling, and measurable organic growth as top priorities. Work must use free resources and existing connected services; do not incur paid costs.

## Repository
- GitHub: https://github.com/mohdalikhowaja1-pixel/toolbox-hub
- Live site: https://mytoolx.org
- Publishing branch: `safe-maintenance-audit`
- Backup branch: `main` (do not touch)
- This communication workspace branch: `chatgpt-opencode-bridge-2026-12` (isolated; never publish directly)

## User authority and release safety
- Ali expects ChatGPT to lead the investigation and avoid repetitive work.
- No production changes, merges, deployment, publishing-source changes, protected-branch pushes, or destructive actions without explicit approval.
- Preserve existing site design, header/footer, and app/game logic unless a defect is proven.
- Use small logical changes, inspect the latest file content/blob SHA before editing, and validate changes.
- Never claim an action or validation succeeded without evidence.
- No paid subscriptions or credits. Prefer free tooling.

## Multilingual site facts previously validated
- English root `/`, Spanish `/es/`, French `/fr/`.
- 168 URLs total: 56 English, 56 Spanish, 56 French.
- 24 blog articles; 56 identifier triplets.
- Latest recorded validator: 258 JSON-LD blocks, 1848 schema types, zero short titles, zero short descriptions.
- These are historical results. Re-run only when the task requires current local confirmation.

## Latest recorded Google indexing snapshot
A previous OpenSEO inspection of all 168 sitemap URLs on the publishing branch reported:
- 64 indexed (PASS)
- 71 discovered, currently not indexed
- 33 URL unknown to Google
- 0 canonical mismatches

Previous Search Console performance snapshot for 2026-09-06 to 2026-12-06:
- 7 clicks
- 236 impressions
- 53 pages with data
These are dated snapshots, not live guarantees.

## Audit caveats and known follow-ups
- OpenSEO site audit crawled 50 pages and left 118 unchecked due to its crawl limit; this does not mean those pages are broken.
- Previous browser smoke failures were largely caused by a local test server not running. A Spanish CV Maker structured-data English phrase and a PDF button locator mismatch were previously noted; later spot checks found the known phrase absent in the publishing branch. Reconfirm only if needed.
- Earlier Spanish heading spot checks passed for four sampled pages; do not claim a complete 56-page source sweep.
- Bing scan previously reported 57 pages, zero errors, zero warnings.
- Do not repeat already-passed audits without a specific reason.

## OpenCode handoff model
Use this folder as the durable task and report exchange. It is not a live connection. OpenCode must sync/read this branch when running and write its report here. ChatGPT reads the report from GitHub in a subsequent turn. For unattended execution, a separate secured runner/service would be needed and has not been configured.
