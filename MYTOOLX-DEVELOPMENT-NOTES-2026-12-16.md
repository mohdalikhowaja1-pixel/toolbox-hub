# MyToolX Development Notes — 16 December 2026

**Purpose:** Consolidate the read-only full-codebase audit findings, proposed improvements, and the 16 December Phase 5 follow-up implementation record in one development note.

**Status:** Documentation only. This note does not change website code, tool logic, styles, integrations, hosting, or production. Audit findings below are reported from the supplied OpenCode audit and are not represented as browser-tested or independently reverified by this note.

**Branch:** `audit-roadmap-and-phase5-notes-2026-12-16`  
**Base:** `safe-maintenance-audit`  
**Production status:** No merge and no deployment.

---

## 1. Audit coverage and limitations

The supplied read-only audit reports static inspection of:

- 174 HTML files: 62 root English pages, 56 Spanish pages and 56 French pages.
- Shared CSS and JavaScript, language switcher, community logic, manifest, sitemap, robots.txt, ads.txt, CNAME and product ZIP assets.
- Inline scripts, styles, forms, metadata, JSON-LD, headers, footers, calculators, games, generators and feedback modal code.
- Four GitHub workflows, two Playwright specs and five audit scripts. Four static scripts were rerun and passed.

The audit explicitly did **not** verify:

- Browser rendering, interactions, responsive layouts, console errors, keyboard-only access, screen readers or mobile devices.
- Live website behaviour, Google Search Console, GA4, Bing, live indexability or current live structured data.
- Google Apps Script backend settings, Web3Forms dashboard controls, Google Drive permissions or repository visibility.
- The Chrome extension implementation, which is outside this repository.

Therefore, code-level observations are candidates for controlled verification, not proof that every reported symptom occurs on the live site.

## 2. Reported healthy checks to preserve

The supplied audit reports:

- Multilingual validation, SEO metadata audit, FAQ parity and internal-link audit passed.
- 7,430 internal links and zero reported orphan pages.
- No duplicate HTML IDs, broken same-page anchors or missing local asset references.
- No inspected unsafe dynamic HTML pattern beyond the documented community code; inspected dynamic values were escaped and external URLs host-restricted.
- External links using `target="_blank"` had `rel` attributes.
- Password generation uses Web Crypto, rejection sampling and Fisher–Yates.
- Existing local-versus-external processing disclosures were found for the image compressor, grammar checker and text summarizer.
- GA4 hostname gating and the small set of disclosed local-storage keys were found.
- Existing focus-visible styling was present on most pages.

These healthy areas are regression guardrails. Do not redesign or replace them without a demonstrated need.

## 3. Findings requiring attention

### P0 — correctness, commercial and user-trust risks

**P0.1 — CSS utility coverage is incomplete**

The audit reports 168 utility-class tokens, representing about 3,419 uses, without matching rules in the available stylesheets or page styles. The reported examples include:

- `.sm:block` missing, affecting the theme label and a banner label on pages using the shared header.
- Missing red and green feedback-state background/border utilities.
- Missing `aspect-[16/9]` on Premium product image frames.
- Other reported missing utilities include `w-12`, `h-12`, `max-w-2xl`, `text-right`, `my-10`, `gap-2.5`, `hover:opacity-80` and `duration-500`.

The audit attributes this to a missing/reproducible Tailwind build pipeline and a configuration that scans only root HTML. Confirm rendered symptoms in a browser before changing CSS. Proposed resolution: establish a reproducible build that scans root, `es/` and `fr/` HTML plus dynamic/template classes, then add a CI check that fails on missing utilities. Preserve existing design tokens and visual identity.

**P0.2 — Giveaway duplicate-submission race**

The audit reports that the one-second campaign clock can re-enable the submit button while an upload is still in progress, in English, Spanish and French giveaway pages. Proposed fix: introduce a submission-in-progress state; the campaign clock must not re-enable the button after submission begins. Test slow uploads, repeated clicks, success, failure and closed-campaign states in all three languages.

The audit also flags the 5 MB image being base64-encoded into an Apps Script JSON request as a payload-size risk. Backend limits are unknown. Verify actual endpoint limits and failure handling before changing upload format or limits.

**P0.3 — Legacy thank-you pages and downloadable product files**

The audit identifies five publicly reachable, noindex thank-you pages that state payment succeeded and link to Google Drive product files, while the Premium page describes an email-instruction model. It also identifies six product ZIPs in the repository root. The audit could not verify repository visibility or Drive sharing permissions.

Owner decision and verification required before deletion, redirect, gating or file movement. First verify the actual payment/delivery process, current customer links, repository visibility, hosting exposure and Drive permissions. Do not break legitimate customer delivery. Do not assume noindex protects a file from direct access.

### P1 — accessibility, data quality and user experience

**P1.1 — Feedback category values are inconsistent**

The audit reports localized option values varying across Spanish and French pages, potentially fragmenting Apps Script moderation sheets. Proposed approach: send stable language-neutral IDs such as `new_tool`, `existing_tool` and stable prize IDs; keep translated text only as the visible label. Normalize and validate on the backend. Confirm the Apps Script schema before changing payloads, because the backend is outside this repository.

**P1.2 — Contact form labels and autocomplete**

Three contact pages have labels without matching `for` and input IDs, and lack name/email autocomplete. Add stable IDs, matching labels and appropriate autocomplete attributes in EN/ES/FR. Verify that form names, payloads, validation and Web3Forms submission remain unchanged.

**P1.3 — Feedback stars and modal keyboard accessibility**

The audit reports rating stars implemented as non-keyboard-operable spans, and modal focus is not moved, trapped or returned. Proposed fix: use accessible radio controls or keyboard-operable buttons with clear accessible names; move focus into the modal, keep keyboard focus inside while open, return focus to the trigger on close, and preserve Escape-to-close. Add a skip-to-content link and consistent reduced-motion handling. Test with keyboard and a screen reader.

**P1.4 — Localized feedback messages**

The shared `community.js` reportedly restores English button text and an English network-error message on Spanish and French community pages. Localize success, error and restored button labels using the existing language mechanism. Do not alter the Apps Script request contract.

**P1.5 — CV Maker draft safety**

The audit reports no autosave/recovery for resume content and a raw confirm-based clear action. Proposed improvement: local draft autosave and restore, an unsaved-changes guard and a clear confirmation dialog. Clearly disclose local storage and provide a deliberate way to clear saved drafts. Preserve the current resume export and template behaviour.

**P1.6 — Image compressor object URLs**

The audit reports object URLs created for downloads/previews without consistent revocation. Track the active URL and revoke it when replaced, cleared or no longer needed. Test repeated image selections and downloads to avoid broken previews.

**P1.7 — Image dimensions and loading**

The audit reports missing explicit dimensions and decoding hints on image elements, with some product images not lazy-loaded. Add width/height and appropriate decoding hints where dimensions are known; use lazy loading only for below-the-fold images. Do not lazy-load critical above-the-fold imagery or reduce image quality.

### P2 — hardening, maintainability and polish

**P2.1 — Third-party script hardening**

The audit reports no Content Security Policy and no Subresource Integrity on three cdnjs QRCode script tags. Evaluate self-hosting or verified SRI hashes, and design a CSP from a complete inventory of required origins and inline scripts. Do not apply a restrictive CSP blindly because it could break tools, analytics, ads or forms.

**P2.2 — AdSense host guard and consent status**

The audit reports AdSense loading on 165 pages without the hostname guard used by GA4, including local/test hosts. Add an equivalent production-host guard only after testing the expected production domains and deployment environment. Separately verify AdSense account settings under Privacy & messaging → European regulations. The source audit cannot determine whether a certified CMP is configured in the account. Do not add a CMP script or change ad behaviour until account status and owner approval are clear.

**P2.3 — Apps Script and Web3Forms controls**

Public client-side endpoint identifiers are not secrets by themselves. Confirm server-side validation, abuse/rate limits, allowed origins where supported, Web3Forms domain restrictions and hCaptcha configuration in the relevant dashboards. These controls cannot be verified from this repository alone. Do not expose private credentials in client code.

**P2.4 — Reduce duplicated shared code carefully**

The audit reports extensive inline JS/CSS and many header/footer variants. Consider extracting shared, non-SEO-critical components in stages. Keep final SEO-critical page content rendered in static HTML. Begin with a small pilot and visual/functional comparison; do not mass-rewrite 174 pages in one step. Preserve page-specific related links, IDs, event handlers, analytics, privacy disclosures and tool/game logic.

**P2.5 — CI and regression coverage**

Current workflows reportedly run browser tests only for PRs targeting `safe-maintenance-audit` or manual dispatch; multilingual validation is manual-only. Add a lightweight static validation job on feature-branch pushes and PRs, including missing CSS utility, local asset/link, multilingual parity and duplicate-ID checks. Browser tests should run when the approved Playwright environment is available. Keep CI changes isolated and verify workflow permissions.

**P2.6 — Image compressor, copy/share and dialog polish**

Add visible error handling and fallback for clipboard failures. Replace blocking `alert()`, `prompt()` and `confirm()` interactions with accessible in-page notifications/dialogs where practical. Prioritize data-loss and task-completion risks over cosmetic changes.

**P2.7 — Campaign banner expiry**

The audit reports the homepage giveaway banner remains visible after the campaign close time. Hide or replace it with a clear closed state after the campaign ends. Use the same authoritative campaign deadline and timezone logic as the giveaway page.

**P2.8 — Homepage category search**

The audit reports homepage search ignores the selected category filter. Make search results respect the active category, and test empty results, changing categories and clearing the search.

**P2.9 — Static asset cache versioning and language switcher**

Review cache-busting for shared CSS and JavaScript. Move contrast/accessibility corrections currently injected at runtime by the language switcher into source CSS/markup where safe. Do not remove working runtime behaviour until equivalent source-level behaviour is verified in all three languages.

**P2.10 — Optional local-first enhancements**

Potential future enhancements, only after core bugs and measurement are stable:
- Recently used and favourite tools stored locally.
- Consistent copy/save actions.
- Shareable calculator result URLs that avoid exposing sensitive inputs.
- Related-tool and relevant guide links.
- A small service worker for offline support, only with a deliberate caching and update strategy.

These are proposals, not approved scope or implemented features.

## 4. Phase 5 implementation record — 16 December 2026

The following changes were prepared in the development follow-up package. They must not be described as live or deployed.

1. **Referral CTA placement:** Removed the Micro1 referral CTA and its DNS prefetch from About, Terms, Privacy and Contact pages in English, Spanish and French. The existing referral destination and identifier were retained on eligible pages; remaining eligible links retain `rel="sponsored noopener"`.
2. **Referral disclosure:** Added a short referral disclosure to all six Terms and Privacy pages across EN/ES/FR. Owner should verify that the wording accurately describes the actual referral benefit and translated meaning.
3. **Privacy data-flow disclosure:** Updated all three Privacy Policies to name Pollinations / `text.pollinations.ai` for the optional AI grammar feature and document the known local-storage keys: `mtx-theme`, `mtx-reaction-best`, `mtx-wordscramble-best` and `mtx-wordscramble-count`. Existing LanguageTool naming in ES/FR was retained. Recheck disclosures if providers or storage behaviour change.
4. **Grammar Checker wording:** Removed the inaccurate five-minute AI cooldown claim and dead cooldown state from the Grammar Checker in all three languages.
5. **Password Generator wording:** Clarified the entropy table as a theoretical upper bound, not a guarantee of actual password randomness or strength in every configuration.
6. **Editorial review:** An AI-assisted proofreading pass was performed on 12 priority Spanish/French pages. This is not native-speaker sign-off. Native review remains recommended.
7. **Documentation:** Updated Phase 5 handover, owner-decision, policy consistency, localization and roadmap records in the prepared follow-up package.

### Phase 5 release gates still open

- Verify the translated referral disclosure and the actual referral benefit.
- Check AdSense dashboard consent configuration for EEA, UK and Switzerland; repository inspection alone cannot confirm account setup.
- Obtain native Spanish and French proofreading where appropriate.
- Run browser, responsive, console, keyboard, modal and form-submission tests. Playwright dependency approval was not granted in the recorded follow-up, so these tests were not run.
- Run live HTTP/indexability, Rich Results and Search Console checks after an approved deployment.
- No merge, push to the publishing branch, production modification or deployment was part of the prepared follow-up package.

## 5. Recommended implementation sequence

1. Verify the highest-risk findings against the correct source snapshot and reproduce them in a browser.
2. Resolve the CSS utility pipeline and giveaway submission race in a contained branch.
3. Investigate thank-you pages, product ZIP exposure, payment/delivery reality and Drive permissions; obtain owner decision before changing customer-facing delivery.
4. Add browser regression coverage and accessibility checks before shared-component refactoring.
5. Fix contact labels, feedback keyboard access/focus, stable form category IDs, CV Maker draft recovery and object URL cleanup.
6. Apply security hardening only after endpoint and script inventories; verify AdSense account consent separately.
7. Address banner expiry, category-aware search, clipboard failures and image metadata.
8. Consider shared-component extraction and optional local-first features only after the core fixes pass tests.

## 6. Working rules and evidence labels

- Preserve design, theme, header/footer identity, app/game calculations, IDs, event handlers, API payloads, payment flows, analytics, privacy disclosures and existing URLs unless a verified defect requires a narrowly scoped change.
- Use a dedicated development branch, backup/rollback point and per-batch change log.
- Do not merge, publish, deploy or alter production without explicit owner approval.
- Do not delete legacy thank-you pages or product assets until customer delivery and access permissions are understood.
- Label each item as **reported by static audit**, **reproduced in browser**, **verified against backend/dashboard**, or **verified live**. Never upgrade a finding's evidence status without performing that check.
- Record test results, changed files, known exclusions and rollback steps after every implementation batch.

**Current note status:** Audit suggestions and Phase 5 follow-up implementation history consolidated. No website code changed by this documentation commit.


## 7. Phase 5 recovery verification and handover correction — 16 December 2026

A follow-up read-only GitHub check clarified the distinction between the recovered source package and the remotely uploaded artifact archive:

- The complete recovered website source is documented as a **local-only** recovery branch, `phase5-recovery-2026-12-16`, at source commit `becd8f40933a2c9f9f3bee85cb9e5277870eb44b`. The source package contains 242 files, including 174 HTML pages (62 English, 56 Spanish, 56 French). It is not itself published as a GitHub source branch.
- The remote branch `phase5-recovery-artifacts-2026-12-16` is a separate archive branch created from `main`. Its commit `72db3e983fd19ca6227e7335812898c72be4374e` adds four recovery artifacts only: the recovery report, complete patch, follow-up patch and ZIP. GitHub comparison confirms this branch is one commit ahead of `main`, with exactly those four added artifacts.
- The uploaded report's statement that the source branch was local-only and no source push occurred is consistent with the remote comparison. Do not describe `phase5-recovery-artifacts-2026-12-16` as the live source-code branch.
- The incomplete branch `phase5-complete-followup-2026-12-16` remains unsuitable as a release source: it contains only 101 files and omits multilingual and supporting directories.
- The `safe-maintenance-audit` branch remains separate and was not changed by the artifact upload. No merge or deployment was performed.

### Recovery package static results (reported in the recovery report, not independently rerun here)

- 168 sitemap URLs, 56 per language; 174 HTML files total.
- 258 JSON-LD blocks parsed, no reported parse errors; no duplicate HTML IDs across the 174 HTML files.
- SEO audit: no duplicate titles/descriptions and no errors; four long-title editorial warnings remain.
- FAQ parity: 23 localized FAQ triplets, no reported errors.
- Internal-link audit: 7,430 links, no reported cross-language errors, empty link text or orphan URLs.
- ZIP/source consistency: 242 files matched after newline normalization; both patches reportedly passed apply checks.

These are recovery-report results, not browser or live-site verification. Browser/Playwright, responsive, keyboard/accessibility, console, live crawl, Search Console, Rich Results and AdSense consent-dashboard checks remain open.

### Residual code-review finding

The recovered English `grammar-checker.html` still reportedly contains unused `aiDownUntil` state and an `aiAllowed` calculation after the cooldown configuration was removed. Spanish and French versions reportedly do not contain this dead state. Keep this as a narrow, reviewable correction candidate; do not silently modify the source package before comparing it with the current safe-maintenance baseline and checking runtime behaviour.

### Premium and Giveaway owner decision

Premium and Giveaway are intended to remain public pages. Do **not** retire them or remove them from the sitemap as part of this release. Verify their public HTTP accessibility, navigation/internal links, canonical/hreflang metadata, sitemap inclusion and indexability in all intended languages. The earlier proposal to hide or privatize them is not the selected direction.

### Production hygiene decision

The approved production policy remains: publish only active website files; remove unused thank-you/promotional files from public production only after confirming they are no longer required for customer delivery; exclude legacy public ZIP archives from the production site; retain retired materials in a private backup. Do not delete or move customer-delivery assets until payment and delivery dependencies are verified.

### Next controlled review sequence

1. Extract and inspect the uploaded recovery ZIP; verify its file inventory and hashes against the recovery report.
2. Compare the recovered 242-file tree against the current `safe-maintenance-audit` baseline, not merely against `main`.
3. Review the 25 follow-up file changes, prioritizing Privacy/Terms disclosures, Grammar Checker, Password Generator, Premium and Giveaway.
4. Resolve the English-only dead cooldown state only if confirmed safe and document the exact diff.
5. Review the four long-title warnings and six excluded pages; confirm that the six excluded pages are intentionally excluded and do not represent lost required content.
6. Verify Premium and Giveaway remain public and discoverable in the release candidate.
7. Complete browser/accessibility/responsive/console and consent-dashboard checks before preparing a release candidate.
8. Present a final file-level report and rollback plan for owner approval. No merge, publishing-branch update or deployment without explicit approval.

**Updated status:** Documentation updated on this notes branch only. Website source, `main`, `safe-maintenance-audit` and production were not modified.


## 8. Premium, Giveaway and excluded-file source review — 16 December 2026

A read-only inspection of the `safe-maintenance-audit` source snapshot confirmed the following source-level facts:

### Premium and Giveaway

- `premium.html`, `es/premium.html` and `fr/premium.html` are present in the 168-URL sitemap. The English Premium page has `index, follow`, a self-canonical URL and EN/ES/FR hreflang alternates. Its new Phase 5 sections add ordering instructions, email-based enquiry, written scope/price/payment agreement, digital delivery, and a purchasing FAQ. The Terms section 5 no-refund wording is the source for the page's statement; the page does not claim an online checkout exists.
- `giveaway.html`, `es/giveaway.html` and `fr/giveaway.html` are present in the sitemap, have index-follow directives, self-canonicals and language alternates. The homepage links to Giveaway and Premium; Giveaway links to Premium. The internal-link analysis reports two inbound links per Giveaway language page (home banner and footer). These pages remain public and indexable by owner decision; do not remove them from navigation or sitemap.
- The Phase 5 complete patch does not change Giveaway HTML, the sitemap, or the homepage navigation. It changes Premium content in all three languages. Therefore the public/indexable state is inherited from the source baseline, not newly implemented by the Phase 5 content patch.
- Live website URLs could not be independently fetched in this review session. The statements above are source-branch findings, not live HTTP verification.

### Six HTML files outside the 168 sitemap URLs

The 174-file HTML inventory includes three index-file aliases (`index.html`, `es/index.html`, `fr/index.html`) that represent the three localized homepage URLs rather than additional sitemap pages. The six genuinely non-sitemap HTML files are:

- `thank-budget.html`
- `thank-you-ai.html`
- `thank-you-contract.html`
- `thank-you-cv.html`
- `thank-you-excel.html`
- `google029c471afb34e549.html` (Google site-verification file)

All five thank-you pages declare `noindex, nofollow` and are omitted from the sitemap, but they remain directly addressable in the repository. Each includes a Google Drive delivery link; the budget, AI, contract, CV and Excel pages must therefore be treated as potentially active customer-delivery endpoints until their current order flow and Drive permissions are checked. Do not delete or redirect them solely because they are absent from the sitemap. The Google verification HTML file may support Search Console ownership verification; retain it unless an alternative verified method is confirmed.

### Public ZIP assets

The repository root contains legacy-looking ZIP assets, including Client Acquisition Prompts, Freelance Contract Kit, two Freelancer/Small Business Excel bundle variants, Monthly Household Budget Tracker and MyToolX Ultimate Resume Pack. Their presence in the source tree does not prove that they are linked, unused or safe to remove. Search all pages and confirm any payment, email and Drive delivery dependencies before excluding them from public production. Keep a private backup before any approved removal.

### Premium content review flags

- The new EN/ES/FR Premium wording correctly makes clear that there is no on-site checkout and that delivery is digital after written agreement. Confirm the real operating process still matches this before release.
- The no-refund sentence matches the existing English Terms section 5 and includes the qualifier “to the extent permitted by applicable law”. It is not a substitute for jurisdiction-specific legal review.
- Spanish Premium FAQ questions continue the site's recorded convention of omitting opening `¿`; do not silently reverse that prior site-wide decision in this release. Native proofreading remains open.

**Updated review status:** Premium and Giveaway source discoverability checks are positive; live availability remains unverified. The five thank-you pages and Google verification file are not approved for deletion. No source or production files were changed by this review.
