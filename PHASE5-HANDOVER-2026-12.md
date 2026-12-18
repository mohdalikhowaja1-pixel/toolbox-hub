# Phase 5 handover - Multilingual content and SEO

**Date:** 2026-12-16
**Updated:** 2026-12-17
**Phase:** 5 (multilingual keyword research, intent review, content quality, localisation, on-page SEO, internal linking, policy consistency, validation, documentation)
**Status:** Implemented, tests passed on static checks, **awaiting owner approval**. Nothing merged, nothing deployed, nothing verified live.
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline (unchanged):** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803`
**Frozen backup (unchanged):** `origin/backup/phase4-pre-deepseek-2026-12-14` = `2ce0147fa1044755a230605b55f7c5c296494ada`
**Worktree:** `.opencode/worktrees/phase5`
**Model used:** `opencode/deepseek-v4.1-flash-free` (displayed as "DeepSeek V4.1 Flash Free")

---

## 1. What this phase was asked to do

Produce a multilingual keyword and intent map for the site, review the 168 published pages for content quality and localisation, improve what could be improved without touching design, logic or policy wording, validate the result, and document it in twelve artifacts plus this handover - without merging, deploying or changing anything in Phase 4.

## 2. Workspace and baseline

| Item | Value |
|---|---|
| Repository | `mohdalikhowaja1-pixel/toolbox-hub` |
| Worktree | `C:\Users\ITSupport\Documents\MyToolX-Agent-Workspace\.opencode\worktrees\phase5` |
| Node.js | v24.22.1 |
| Pages in scope | 168 (56 English, 56 Spanish, 56 French) |
| Phase 4 branch state | `phase4-deepseek-content-seo-2026-12` at `0f7eb1b`, tree clean |
| Pre-edit snapshot | `.opencode/backups/phase5-pre-edit-0f7eb1b.zip` - 15,723,189 bytes, 229 files, SHA-256 `f354697e73609703af598f09d7b0b25a2164a896960d11ab5a38827a4234578d` |
| Snapshot verification | Per-file SHA-256 manifest (229 rows) + `git --work-tree=<extract> diff --stat 0f7eb1b` empty + second extraction identical |
| Worktree isolation | `main`, `safe-maintenance-audit` and the Phase 4 branch were never checked out or modified in this worktree |

## 3. Commits in this phase

| Commit | Batch | Scope |
|---|---|---|
| `530bc2f` | L1 | Spanish register consistency: `es/blog.html`, `es/blog-love-calculator.html` |
| `ead93c4` | C1 | Bio Generator: parsing rules, per-platform output, limits, 2 FAQ items (EN/ES/FR) |
| `6631dff` | C2 | Premium: ordering steps, delivery, refund position, purchasing FAQ (EN/ES/FR) |
| `3d17843` | C3 | Password generator: entropy table, guarantees, limits, softened FAQ claim (EN/ES/FR) |
| `4734c78` | C3a | Decimal alignment in the new ES/FR entropy table |
| `2b82def` | C4 | Grammar checker: data flow, 300-word cap, fix list, language selection (EN/ES/FR) |
| `93f71b6` | L2 | Image compressor: add the section that ES/FR were missing |
| *(this batch)* | B9/B10 | 11 artifacts + this handover |

16 site files changed in total, 0 removed, 0 renamed. Full per-batch detail, including the revert command for each, is in `.opencode/artifacts/phase5-change-log.md`.

## 4. Coverage

| Area | Covered |
|---|---|
| Keyword and intent map | 168 of 168 pages, with primary, secondary, semantic and long-tail terms |
| Intent / cannibalization | 23 tool-article pairs measured by heading-vocabulary overlap; 0 pairs above the near-duplicate threshold |
| Content quality | 4 topics improved in three languages; 21 short pages reviewed and left short with reasons |
| Localisation | 56/56/56 parity; untranslated-content scan; register check; numeric and punctuation audit |
| On-page SEO | Titles, descriptions, canonicals, hreflang, JSON-LD, heading structure checked on all 168 pages |
| Internal linking | 7,452 anchors, 169 targets, 0 orphans, 6 pages with 2 inbound links reviewed |
| Policy consistency | Claims compared against code; 2 inconsistencies fixed; 4 gaps recorded as owner decisions |
| Validation | 4 repository audit scripts + protected-region diff + tag balance + whitespace check |

## 5. Keyword research outcome

`.opencode/artifacts/phase5-keyword-research-168-pages.md` maps every page to its primary term, secondary terms, semantic field and long-tail phrasing, with three tables of 56 rows.

**No search volume, difficulty, CTR, ranking or demand figure appears anywhere in that document.** No such data was available: there is no Search Console access, no keyword-tool export and no analytics extract in this workspace. The LKD/HKD metrics named in the brief were never defined, so no difficulty score was invented; pages are categorised instead as transactional, commercial, informational or navigational, and terms are grouped as primary, secondary, semantic or long-tail.

## 6. Content quality outcome

Four topics were rewritten to explain their own mechanism, verified against their own JavaScript:

- **AI Bio Generator** now states how input is parsed (first item = role, next five = skills), what each platform output contains, and what the tool cannot do. Two questions the behaviour provokes were added as visible Q&A *and* matching FAQ schema.
- **Premium** now shows a four-step ordering sequence, digital delivery, and the existing no-refund position, all quoted from `terms.html` sections 4 and 5. It states explicitly that there is no checkout on the site.
- **Password generator** now shows an entropy table derived from its own alphabet (88 characters, ≈6.46 bits per character, 51.7 bits at length 8 through 206.7 bits at length 32), what it guarantees, and what it cannot do. An overstated FAQ claim ("prevent automated cracking") was softened to "makes guessing attacks slower" in both visible copy and schema, in all three languages.
- **Grammar checker** now discloses the data path: 300-word cap, 11-entry offline dictionary, LanguageTool by default, optional AI rewrite with a five-minute cooldown, dictionary fallback, 50-row change list.

Word counts rose from 314-455 to 591-762 per page. No page was padded; 21 short pages were reviewed and deliberately left unchanged because the tool itself is the content.

## 7. Localisation outcome

- **0** untranslated sentences in Spanish; **1** in French, which is a deliberate quotation of English grammar errors inside a French teaching article.
- **0** identical titles or descriptions between English and either translation.
- Spanish register: 5 peninsular `vuestro/vuestra` forms removed; one `usted` kept because it is inside a quoted sample letter.
- French register: uniformly `vous`.
- **1** real translation-completeness gap found and fixed: the image compressor's ES/FR pages were missing the English guidance section.
- The 288 Spanish question sentences without an opening `¿` are a pre-existing owner decision, followed but not reversed.
- Numeric conventions are mixed (44 comma vs 58 dot decimals in Spanish) - pre-existing, measured, and recorded as an owner decision rather than silently changed.

## 8. Validation outcome

All four repository audits pass at `93f71b6`:

```
node scripts/validate-multilingual.js    PASSED: multilingual static validation
node scripts/audit-seo-metadata.js       MYTOOLX_SEO_METADATA_AUDIT_PASSED
node scripts/audit-faq-parity.js         MYTOOLX_FAQ_AUDIT_PASSED
node scripts/audit-internal-links.js     MYTOOLX_INTERNAL_LINK_AUDIT_PASSED
```

Additional checks:

- protected regions (executable scripts, styles, IDs, handlers, header, footer, analytics/ad counts) identical in 13 of 16 files; the three exceptions add exactly two declared IDs (`ordering`, `premium-faq`) and JSON-LD FAQ entries;
- `<div>`, `<section>` and `<p>` balanced in all 16 changed files;
- 0 real trailing-whitespace defects (the 748 `git diff --check` findings are CRLF artefacts of the repository's blob format);
- 0 mojibake in the 16 changed files.

**Not performed:** browser rendering, responsive layout, keyboard/accessibility, console errors, Lighthouse, W3C validation, rich-results testing, live crawl, Search Console, native-language review. The repository has no `package.json` or `node_modules`, so the existing Playwright specs cannot run without an owner-approved dependency install.

## 9. Regression protection

| Protected area | Status |
|---|---|
| Calculator and game logic | Unchanged - no executable script differs in any edited file |
| Theme logic and `localStorage` keys | Unchanged |
| Header and footer markup | Byte-identical in all 16 files |
| AdSense and GA4 calls | Identical counts in all 16 files |
| CSS, JS, extension, build config | Not touched |
| URLs, file names, canonical, hreflang | Not changed |
| `sitemap.xml`, `robots.txt`, `ads.txt` | Not changed |
| Phase 4 branch and backup refs | Unchanged (`0f7eb1b` / `2ce0147`) |

The only structural additions are two `<section id>` anchors on the premium page in three languages, added because the page now has two new sections. They follow the existing ID naming so that `validate-multilingual.js` continues to pass.

## 10. Recovery

- Snapshot: `.opencode/backups/phase5-pre-edit-0f7eb1b.zip`, SHA-256 `f354697e73609703af598f09d7b0b25a2164a896960d11ab5a38827a4234578d`.
- Whole-phase revert: `git revert --no-edit 93f71b6 2b82def 4734c78 3d17843 6631dff ead93c4 530bc2f`.
- Per-batch revert commands are listed in `phase5-change-log.md`.
- Full procedure, including zip-only restore and the UTF-8/encoding warning, is in `phase5-restore-and-rollback-guide.md`.
- Nothing external was changed, so reverting the commits is a complete reversal.

## 11. Candidate path for the owner's review

1. Read this handover and `phase5-owner-decisions.md` (D1 and D2 are blocking).
2. Review the diff of the 16 site files, starting with `premium.html` and `password-generator.html`, which carry the most commercial and security-sensitive wording.
3. Decide D1 (micro1 disclosure) and D2 (AdSense consent) before any release.
4. Approve or reject native proofreading (D9).
5. If approved, open a release task that merges the branch into the publishing branch through the normal owner-approved process. Phase 5 itself does not merge.

## 12. Roadmap

`phase5-future-improvement-roadmap.md` sequences Phase 6 as measurement and compliance work (Search Console export, micro1 disclosure, consent position, native review, browser harness) and Phase 7 as evidence-gated structural work (games hub, breadcrumbs, new topics). Nothing in the roadmap is implemented.

## 13. Owner decisions

Eleven items, in `phase5-owner-decisions.md`. Two are blocking:

- **D1** - the sponsored `refer.micro1.ai` link appears on 162 pages with `rel="sponsored noopener"` and no reader-facing disclosure. Proposed wording in three languages is included for approval; Phase 5 did not apply it because the assignment forbids inventing a disclosure.
- **D2** - AdSense and GA4 run on 165 pages with no consent mechanism in the repository. Whether a CMP is configured in the AdSense dashboard cannot be seen from code.

The remaining nine cover the Spanish `¿`, decimal and percent conventions, the "AI" product naming, the undefined LKD/HKD metrics, privacy-policy gaps, four long titles, native proofreading, browser test dependencies and five structural items left unchanged.

## 14. Artifacts

| File | Contents |
|---|---|
| `phase5-keyword-research-168-pages.md` | Page-by-page keyword and intent map, 168 rows |
| `phase5-search-intent-and-cannibalization.md` | Intent split, 23 pair overlaps, verdicts |
| `phase5-content-quality-review.md` | What changed, claim verification, pages left short |
| `phase5-localization-review.md` | Parity, register, punctuation, numerals, completeness |
| `phase5-internal-linking-and-user-journeys.md` | Link graph, weak pages, five journeys |
| `phase5-policy-consistency-review.md` | Claims vs code, disclosure gaps |
| `phase5-validation-report.md` | Commands, results, exclusions, incident log |
| `phase5-change-log.md` | Per-batch commits, files, revert commands |
| `phase5-future-improvement-roadmap.md` | Sequenced Phase 6/7 proposals |
| `phase5-owner-decisions.md` | 11 decisions, 2 blocking |
| `phase5-restore-and-rollback-guide.md` | Recovery commands and verification |
| `PHASE5-HANDOVER-2026-12.md` | This document |

## 15. Status statement

Implemented. Static tests passed. Protected regions preserved. Nothing merged, deployed, pushed or verified live. The Spanish and French additions have not been read by a native speaker, and no browser or responsive check was performed. Owner approval is required before this branch goes anywhere near production.

## 16. 2026-12-17 owner-approved implementation batch

**Status:** Implemented locally; static tests passed; **awaiting owner approval**. Nothing pushed, merged, deployed or verified live.
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline before batch:** `cf6981eb7cfd171dfb85d640e90588106c43d937`
**Implementation commit:** `3259d99d2666ebff4e432e2db82ec6028cb790ba` (179 tracked files)
**Documentation commit:** the local commit immediately following `3259d99d` on this branch (this section, change log and validation report update).
**Worktree:** `.opencode/worktrees/phase5`

### 16.1 What changed

- **Sitemap / indexing:** `sitemap.xml` reduced from 168 to **159 URLs (53 EN / 53 ES / 53 FR)** by removing the 9 hidden URLs (`premium`, `giveaway`, `blog-premium-bundles` in EN/ES/FR). Those 9 preserved files now carry `noindex, follow` (changed from `index, follow`). The 5 Thank You pages remain `noindex, nofollow` and absent from the sitemap. `robots.txt` remains allow-all with the sitemap line; no redirects were invented; hidden pages remain accessible directly but non-indexable. Canonical/hreflang alternates validated on all 159 sitemap pages; `lastmod` values remain valid (2026-11-08 to 2026-12-11).
- **Public promo/internal link cleanup:** removed the shared footer Premium link wrapper from 170 HTML files; removed the festive giveaway ribbon/countdown JS and Premium Store teaser from the 3 home pages; removed the seasonal campaign section from the 3 About pages; removed the Premium questions FAQ item from the 3 Contact pages; removed the Premium quick link from the 3 Community pages; removed the Premium guide card from the 3 Blog index pages and adjusted their JSON-LD ItemList from 24 to 23 items (positions 1-23); removed the Premium read-next card from the 3 Love Calculator blog pages. Hidden/Thank You files and assets were preserved except for robots-meta changes on hidden pages and the shared footer removal; hidden pages' own content and scripts are intact. Home CSS definitions and feedback-modal Premium `<optgroup>` metadata were preserved because they are not navigation links.
- **Referral, privacy and terms (EN/ES/FR):** removed the Micro1 `dns-prefetch` and header Remote Jobs CTA from About, Contact, Privacy and Terms in all three languages (12 files) per the approved follow-up package; referral CTA remains on 144 of 159 sitemap pages (15 sitemap pages without it: those 12 plus 3 Community pages). All six Privacy/Terms pages now disclose that Micro1 is an independent third-party referral partner, not owned or operated by MyToolX, with referral/campaign parameters, possible referral benefit/commission, and Micro1's own terms/privacy for listings, applications and employment. Privacy section 1 names LanguageTool and optional Pollinations AI (`text.pollinations.ai`) with fallback; section 3 names the Google Apps Script campaign endpoint and restricted admin-only Google Drive screenshot storage with submitted fields/base64; section 5 names GA4 `G-W8KM3G3BYL`, AdSense `ca-pub-3410254230554312` and all 11 implemented localStorage keys; section 8 of Privacy and section 9 of Terms contain the referral disclosure. No unsupported merchant/payment/refund commitments were invented.
- **Grammar Checker:** removed the visible five-minute AI cooldown wording and dead code (`AI_ENABLED`, `AI_COOLDOWN_MS`, `aiDownUntil`, `currentEnglish`, `aiAllowed`) in EN/ES/FR; working AI -> LanguageTool fallback, 300-word cap, local dictionary, LanguageTool default request, optional Pollinations request and timeouts remain. Named Pollinations AI (`text.pollinations.ai`) in the visible privacy card, visible FAQ, matching FAQPage JSON-LD answer and footer description; translated leftover English status/display strings in ES/FR.
- **Password Generator:** clarified in EN/ES/FR that the 88-character table is a theoretical maximum search space and that guaranteed-group output has slightly lower actual possible outputs/entropy. Table numbers and generator scripts are identical to baseline.
- **Structured data/technical:** JSON-LD parsed cleanly across all 174 HTML files (258 blocks, 168 pages, 0 duplicate keys); duplicate HTML IDs 0; duplicate metadata/canonical 0; sitemap/page hreflang sets match; 4 pre-existing long-title editorial warnings unchanged. 666 inline scripts parsed without syntax errors on changed pages.
- **Validators/tests:** updated hardcoded sitemap expectations to 159/53 in `scripts/validate-multilingual.js`, `scripts/audit-seo-metadata.js`, `scripts/audit-live-indexability.js`, `tests/full-site-browser-audit.spec.cjs` and the step label in `.github/workflows/free-playwright-browser-qa.yml`. Kept `tests/browser-smoke.spec.cjs` Spanish file inventory at 56 because all 56 files per language remain on disk (53 public + 3 hidden).

A complete per-file manifest with every modified path and reason is in `.opencode/artifacts/phase5-change-log.md` under "2026-12-17 - Owner-approved implementation batch". Prior sections of this handover and prior decisions remain unchanged as history; D1 (Micro1 referral disclosure) is implemented by this batch, while D2 (AdSense dashboard CMP verification) remains open.

### 16.2 Validation performed

| Check | Result |
|---|---|
| `node scripts/validate-multilingual.js` | PASSED: 159 URLs (53/53/53), 24 blog articles, 53 identifier triplets, 240 JSON-LD blocks in sitemap pages, 1,761 schema types |
| `node scripts/audit-seo-metadata.js` | PASSED: 159 pages, 0 errors, 0 duplicate titles/descriptions, 4 existing editorial warnings |
| `node scripts/audit-internal-links.js` | PASSED: 159 sitemap pages, 6,842 links, 0 cross-language errors, 0 textless links, 0 orphan URLs, 0 warnings |
| `node scripts/audit-faq-parity.js` | PASSED: 159 sitemap pages, 53 triplets, 69 FAQ-schema pages, 0 errors |
| Python XML parse | `sitemap.xml` well-formed |
| `.opencode/tmp/verify-phase5.cjs` | `ok: true`: sitemap 159 unique/53 each, hidden/Thank You exclusions, 0 public hidden-page links, 0 footer premium links, legal tokens/sections, grammar dead-code removal, password scripts/tables unchanged, blog ItemList 23, 666 inline scripts parsed, UTF-8 clean, 0 new duplicate IDs/meta, GA4 170 / AdSense 165 tag page sets unchanged |
| `.opencode/tmp/verify-phase5.py` | `ok: true`: XML/alternates parity, 258 valid JSON-LD blocks with 0 duplicate keys, tag balance 0 new imbalances on 173 changed HTML, 0 duplicate IDs across 174 HTML, lxml parse 0 errors |

### 16.3 Not tested / remaining risks

- **Browser/Playwright smoke tests not run:** repository has no `package.json` or `node_modules`; installing dependencies requires owner approval. No rendered layout/responsive, keyboard/accessibility, console-error, modal interaction or full-site browser audit was executed; workflow changes were not executed.
- **AdSense readiness:** source verification only — GA4 `G-W8KM3G3BYL` on 170 HTML pages and AdSense `ca-pub-3410254230554312` on 165 pages; no `adsbygoogle.push` or CMP/consent framework found in source. Account approval, ad serving and dashboard CMP activation (including EEA/UK/Swiss requirements) are not verified and remain owner-side checks. No CMP or ad integration was added.
- **Thank You dependencies:** Google Drive delivery links and possible checkout/tool references cannot be verified externally from source; files were preserved with `noindex, nofollow`, kept out of the sitemap and unlinked from indexable pages. No Thank You page was deleted or redirected.
- **Native-language review:** ES/FR wording is AI-assisted proofreading only; no native human review performed.
- **Live checks:** no production testing, live crawl, Search Console, Rich Results, W3C validator, Lighthouse/axe or deployment verification was performed; `audit-live-indexability.js` was updated to expect 159 but not run.
- Four pre-existing long-title editorial warnings remain unchanged pending Search Console evidence.

### 16.4 Backup and rollback

Pre-edit backup directory (created before edits; not overwritten):

```text
recovery/phase5-owner-approved-implementation-2026-12-16/
  originals/ (223 files)
  manifest.json, manifest.sha256
  original-commit.txt (cf6981e...)
  pre-existing-status.txt, pre-existing-uncommitted.patch
  pre-edit-originals.zip (15,705,582 bytes; SHA-256 A9BA5B45E345095B9A2B20D50C64383E492A5693DD645D700279A1D3A1621362)
```

Post-edit artifacts added under the same directory without overwriting pre-edit files: `post-edit-changes.patch`, `modified-files-sha256.txt`, `post-edit-status.txt`, `rollback-instructions.md`.

Rollback:
- Revert the implementation and documentation commits with `git revert --no-edit 3259d99d2666ebff4e432e2db82ec6028cb790ba <docs-commit>` once the docs commit SHA is known; or restore all tracked files to baseline `cf6981eb7cfd171dfb85d640e90588106c43d937`.
- Per-file restore commands and the complete modified-file checksum list are in `rollback-instructions.md` and `modified-files-sha256.txt`; HTML/scripts/sitemap/test/workflow originals are also in `originals/`, while `.opencode/artifacts/` documentation originals are recoverable from baseline git (`.opencode` was excluded from `originals/`).

No merge, push, deployment, DNS, hosting, analytics, Search Console, credential or production action occurred. Owner approval is required before merging or deploying this branch.

## 17. 2026-12-18 follow-up: ES/FR Community feedback handler fix

**Status:** Implemented locally; static and focused checks passed; **awaiting owner approval**. Nothing pushed, merged, deployed or verified live.
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Starting tip:** `3f0c23d1856480e4e5a295220a9af250787c3e83`
**Scope:** 2 site HTML files plus this handover, `.opencode/artifacts/phase5-change-log.md` and `.opencode/artifacts/phase5-validation-report.md`.

### 17.1 Defect and correction

- **Confirmed pre-existing defect:** the English Community form used `onsubmit="submitCommunityFeedback(event)"`, a function defined in `community.js`. The Spanish and French forms called undefined functions: `submitComunidadFeedback(event)` in `es/community.html` and `submitCommunautéFeedback(event)` in `fr/community.html`. Submitting those forms would throw a `ReferenceError` before validation, payload creation or `fetch`.
- **Correction:** both localized forms now use the existing `submitCommunityFeedback(event)` handler, matching English. Only the `onsubmit` attribute changed in each file (1 line each). `community.js` was not changed.
- **Localized interface preserved:** `community.js` reads `LANG` from `<html lang>` (`es`/`fr`), so the existing handler continues to use the localized validation, success and error messages for Spanish and French, and the localized modal labels, fields, options, IDs and button text remain untouched.
- **Preserved:** all form fields, IDs, names, options, validation, API endpoint, payload structure, success/error behavior, success reset/modal close timeout behavior and page design. The English form and shared script were unchanged.

### 17.2 Validation performed

| Check | Result |
|---|---|
| `node --check` on all 10 tracked JS/CJS files | Passed for all (`community.js`, `lang-switcher.js`, `tailwind.config.js`, 5 scripts, 2 test specs) |
| Focused static/runtime check `.opencode/tmp/verify-community-fix.cjs` | PASSED: 3 pages have exactly one `#communityForm` with `submitCommunityFeedback(event)`; no undefined localized handler names; 1 `community.js` reference per page; inline scripts parse; handler is a global function in `community.js`; review and suggestion payloads, API POST, localized success text, validation error text and no-fetch validation path verified for EN/ES/FR with a stubbed DOM/fetch (no external requests) |
| Whole-site inline script parse | 666 inline scripts checked, 666 OK, 0 failures |
| `node scripts/validate-multilingual.js` | PASSED: 159 URLs (53/53/53), 24 blog articles, 53 identifier triplets, 240 JSON-LD blocks, 1,761 schema types |
| `node scripts/audit-seo-metadata.js` | PASSED: 159 pages, 0 errors, 0 duplicate title/description groups |
| `node scripts/audit-internal-links.js` | PASSED: 159 sitemap pages, 6,842 links, 0 warnings |
| `node scripts/audit-faq-parity.js` | PASSED: 159 sitemap pages, 53 triplets, 0 errors |
| `node .opencode/tmp/verify-phase5.cjs` / `python .opencode/tmp/verify-phase5.py` | Both `ok: true`, 0 errors (159 sitemap URLs, 258 valid JSON-LD blocks, 0 duplicate IDs, 666 inline scripts parsed, analytics tag sets unchanged) |
| Existing handler parity script | `community.html` triplet now handler-equal (`cur_equal True`, baseline was `False`); other affected triplets unchanged |

### 17.3 Backup and rollback

- **New dated backup created before edits:** `recovery/phase5-community-feedback-fix-2026-12-17/` (created 2026-12-17T07:30Z; manifest `manifest.json`, checksums `manifest.sha256`, `originals/` copies of the 2 HTML files and 3 docs, `pre-edit-originals.zip` 49,643 bytes SHA-256 `bfaf092e83eab823abe47c36f035e2f0db939954755eb317ef60afe3c9baac0c`, `pre-edit-status.txt`, `original-commit.txt`, `rollback-instructions.md`).
- **All existing recovery artifacts preserved unchanged**, including `recovery/phase5-owner-approved-implementation-2026-12-16/` and `.opencode/backups/`.
- Rollback: `git revert --no-edit <follow-up-commit>` or restore the backed-up originals; the only site change is the two `onsubmit` attribute values. No external side effects.

### 17.4 Browser/Playwright availability

Browser testing could **not** be performed or enabled without installing additional dependencies:

- No `package.json`, `package-lock.json` or `node_modules` in this worktree, workspace root or other worktrees.
- Node resolution and the global npm module directory contain none of `@playwright/test`, `@axe-core/playwright`, `playwright` or `playwright-core`.
- Playwright browser binaries are cached under `%LOCALAPPDATA%\ms-playwright`, but the required Node test packages are missing. No dependency was installed and no browser test was run. Installing them requires explicit owner approval; owner approval is requested for `@playwright/test` and `@axe-core/playwright` (the packages used by the repository workflow) if browser testing is wanted.

No merge, push, deployment or production change occurred. Owner approval is required before merging or deploying this branch.
