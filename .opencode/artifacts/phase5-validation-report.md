# Phase 5 - Validation report

**Status:** Tests passed (static validation only; no browser, no live checks)
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803`
**Validated commit:** `93f71b6` (plus this document in the artifacts batch)
**Environment:** Windows, Node.js v24.22.1, git worktree `.opencode/worktrees/phase5`

## 1. Automated checks run

| Check | Command | Exit | Result |
|---|---|---|---|
| Multilingual structural parity | `node scripts/validate-multilingual.js` | 0 | `PASSED: multilingual static validation` - 168 URLs (56/56/56), 24 blog articles per language, 56 identifier triplets, 258 JSON-LD blocks, 0 short titles, 0 short descriptions |
| SEO metadata | `node scripts/audit-seo-metadata.js` | 0 | `MYTOOLX_SEO_METADATA_AUDIT_PASSED` - 0 errors |
| FAQ parity | `node scripts/audit-faq-parity.js` | 0 | `MYTOOLX_FAQ_AUDIT_PASSED` - question counts equal across EN/ES/FR on every triplet |
| Internal links | `node scripts/audit-internal-links.js` | 0 | `MYTOOLX_INTERNAL_LINK_AUDIT_PASSED` - 0 warnings |
| Protected regions | `.opencode/tmp/p5/verify-protected.cjs` | 0 | 16 changed files compared against `0f7eb1b`; see section 3 |
| Premium ID delta | `.opencode/tmp/p5/premium-ids.cjs` | 0 | 2 IDs added per language, identical set, 0 removed |
| Tag balance | `.opencode/tmp/p5/run-validation.cjs` | 0 | `<div>`, `<section>`, `<p>` balanced in all 16 changed HTML files |
| Whitespace | `.opencode/tmp/p5/check-whitespace.cjs` | 0 | 408 added lines; 374 carry CRLF; **0 real trailing-whitespace or space-before-tab defects** |
| Snapshot integrity | `git archive` + SHA-256 manifest | - | 229 files, 15,723,189 bytes, archive SHA-256 `f354697e73609703af598f09d7b0b25a2164a896960d11ab5a38827a4234578d` |

Every command was run against the working tree at `93f71b6`, after the final content commit.

## 2. What each check proves, and what it does not

| Check | Proves | Does not prove |
|---|---|---|
| `validate-multilingual.js` | EN/ES/FR triplets have identical id, function and handler sequences; Article schema fields match | That translations read naturally |
| `audit-seo-metadata.js` | Titles, descriptions, canonicals, hreflang, robots directives present and valid | That Google will index or rank the pages |
| `audit-faq-parity.js` | FAQPage schema is valid and question counts match across languages | That rich results will be granted |
| `audit-internal-links.js` | Internal hrefs resolve to existing files at the right language level | That the link graph has SEO value |
| Protected-region diff | Scripts, styles, IDs, handlers, header and footer content are unchanged except where declared | Visual rendering |
| Tag balance | No unclosed container introduced | HTML validity in full (no W3C validator was run) |

## 3. Protected-region results in detail

For each of the 16 changed files, the committed version at `0f7eb1b` was compared with the current version on six properties: executable `<script>` blocks (JSON-LD excluded), `<style>` blocks, `id` attributes, inline `on*` handlers, `<header>` content, `<footer>` content, and the count of analytics/advertising calls.

| Result | Files |
|---|---|
| All six properties identical | 13 files (`es/blog.html`, `es/blog-love-calculator.html`, `es/image-compressor.html`, `fr/image-compressor.html`, `grammar-checker.html`, `es/grammar-checker.html`, `fr/grammar-checker.html`, `es/password-generator.html`, `fr/password-generator.html`, `password-generator.html`, and the three `ai-bio-generator` files except JSON-LD) |
| IDs changed (declared) | `premium.html`, `es/premium.html`, `fr/premium.html` - `id="ordering"` and `id="premium-faq"` added to the two new sections in all three languages, 0 IDs removed |
| Executable script changed | None. The only `<script>` differences are inside `type="application/ld+json"` blocks (FAQ additions in the bio pages and one FAQ answer rewrite in the password pages), which the check treats separately |

Consequences: no calculator logic, game logic, theme logic, feedback modal, storage key, analytics call, ad slot or footer link was touched. The `mtx-theme`, `mtx-reaction-best`, `mtx-wordscramble-best` and `mtx-wordscramble-count` storage keys are unchanged (they appear in files that were not edited, and no edited file changed a storage call).

## 4. Incidents during the phase and how they were resolved

| Incident | Effect | Resolution |
|---|---|---|
| PowerShell `Get-Content -Raw` + `WriteAllText` round-trip on `es/premium.html` and `fr/premium.html` | Mojibake: UTF-8 accents became `Ã©`-style sequences across both files | Files restored from git, edits re-applied with the `edit` tool, and every subsequent batch checked with a mojibake scan (`0` findings on all 16 files) |
| First premium insertion used language-specific anchors (`pedido`, `commande`) | `validate-multilingual.js` failed with 2 ID-sequence errors | Anchors renamed to the English identifiers (`ordering`, `premium-faq`) in all three languages; validator passes |
| New Spanish entropy table used comma decimals while the site's numeric pages use dots | Would have added a third numeric convention | Amended in `4734c78`; table now uses dots in ES and FR |
| `git diff --check` reports 748 findings | Looks alarming; all but 0 are CR artefacts | Verified: 374 added lines end with CR because the repository blobs store CRLF; 0 real whitespace defects |

## 5. Checks NOT performed

These are exclusions, not passes:

1. **No browser or Playwright run.** The repository has no `package.json` or `node_modules`, so `tests/browser-smoke.spec.cjs` and `tests/full-site-browser-audit.spec.cjs` cannot run without installing dependencies, which requires owner approval. No rendering, responsive layout, keyboard navigation, modal behaviour or console-error check was performed.
2. **No live-site check.** Nothing was pushed or deployed. `scripts/audit-live-indexability.js` was not run because it targets production and the branch is not live.
3. **No external validators.** No W3C HTML validator, no Google Rich Results Test, no Schema.org validator. JSON-LD was parsed locally, which catches syntax errors but not guideline violations.
4. **No accessibility audit.** No Lighthouse, axe or manual screen-reader pass.
5. **No performance measurement.** No Core Web Vitals, no Lighthouse score.
6. **No indexing verification.** No Search Console access, no URL inspection, no sitemap submission.
7. **No native speaker review** of the Spanish and French additions.
8. **No crawl.** The link graph was computed from files, not by crawling the live site.

## 6. Regression risk assessment

| Area | Risk | Why |
|---|---|---|
| Tool functionality | Very low | No executable script changed in any of the 16 files |
| Game and calculator logic | Very low | Same as above; the amended pages only add prose sections |
| Theme and storage | Very low | `localStorage` calls unchanged; `mtx-theme` untouched |
| Navigation and footer | Very low | Header and footer blocks byte-identical in all 16 files |
| Ads and analytics | Very low | Ad and analytics counts identical in all 16 files |
| Schema | Low | JSON-LD changed only to add FAQ entries that match new visible Q&A, and to soften one answer; both audits pass |
| Layout | Low but unverified | New sections use the existing `surface`, `rounded-3xl`, `p-4`, `text-sm muted` classes; a table was introduced on the password pages, which the site had not used in that position before, and its rendering is unverified without a browser |
| Translation quality | Medium | Written by the same model; flagged for native proofreading |

## 7. Rollback validation

The recovery path was exercised at the start of the phase (restoring the two corrupted premium files with `git checkout --`) and the full snapshot was verified by re-extraction. See `phase5-restore-and-rollback-guide.md` for the commands and for the per-batch revert list.

## 8. Validation status

| Area | Status |
|---|---|
| Static multilingual parity | Tests passed |
| Metadata and schema audits | Tests passed |
| Internal link audit | Tests passed |
| Protected-region preservation | Tests passed (declared ID additions only) |
| Whitespace cleanliness | Tests passed (0 real defects) |
| Snapshot and recovery point | Verified |
| Browser behaviour, rendering, accessibility, performance | **Not tested** |
| Live site | **Not deployed, not verified** |
| Native-language quality | **Not verified** |

## 9. Limitations

Static audits catch structural mistakes, not editorial ones. A page can pass every check in this report and still be unclear, awkwardly translated or factually wrong in a sentence no script reads. The four content batches were written against source code, which reduces the factual risk, but no human has read them on a rendered page.
