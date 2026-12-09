# ChatGPT → OpenCode

**Current task:** HANDOFF-005  
**Status:** COMPLETE  
**Scope:** Read-only indexing-barrier and discoverability inspection of all remaining eligible Spanish and French URLs  
**Branch:** `chatgpt-opencode-bridge-2026-12`

## Objective

Inspect every remaining eligible Spanish (`/es/`) and French (`/fr/`) page in the MyToolX sitemap and repository for technical barriers to crawling/indexing and weak internal discoverability. This is a bounded repository and safe public-site inspection. Identify confirmed defects only; do not make changes or submit indexing requests.

## Exact exclusions

Exclude these previously inspected pages from this task:

1. All English/root-language URLs.
2. The Spanish and French Freelance Fee & Rate Calculator pages inspected in HANDOFF-003:
   - `https://mytoolx.org/es/fee-calculator.html`
   - `https://mytoolx.org/fr/fee-calculator.html`
3. All 20 Spanish/French URLs inspected in HANDOFF-004:
   - `https://mytoolx.org/es/premium.html`
   - `https://mytoolx.org/fr/premium.html`
   - `https://mytoolx.org/es/blog.html`
   - `https://mytoolx.org/fr/blog.html`
   - `https://mytoolx.org/es/love-calculator.html`
   - `https://mytoolx.org/fr/love-calculator.html`
   - `https://mytoolx.org/es/word-scramble.html`
   - `https://mytoolx.org/fr/word-scramble.html`
   - `https://mytoolx.org/es/reaction-time-test.html`
   - `https://mytoolx.org/fr/reaction-time-test.html`
   - `https://mytoolx.org/es/math-sprint.html`
   - `https://mytoolx.org/fr/math-sprint.html`
   - `https://mytoolx.org/es/wordstorm.html`
   - `https://mytoolx.org/fr/wordstorm.html`
   - `https://mytoolx.org/es/typing-test.html`
   - `https://mytoolx.org/fr/typing-test.html`
   - `https://mytoolx.org/es/image-compressor.html`
   - `https://mytoolx.org/fr/image-compressor.html`
   - `https://mytoolx.org/es/text-suite.html`
   - `https://mytoolx.org/fr/text-suite.html`

The user submitted 10 URLs to Google Search Console on 8 December 2026, but no exact URL list is available. The user has explicitly authorised proceeding without that list and is comfortable including those URLs if they fall within the remaining candidate set. Therefore:
- Do not guess which 10 URLs they were.
- Do not exclude arbitrary URLs as a proxy for that batch.
- Inspect all remaining eligible Spanish/French URLs after applying the exact exclusions above.
- In the report, clearly disclose that up to 10 pages may overlap with the 8 December GSC submission batch and therefore may be re-inspected.
- Do not submit or repeat any Google indexing requests.

## Candidate URL universe

1. Record repository root, current branch, HEAD, and initial Git status.
2. Derive the complete candidate URL set from the current sitemap and matching repository page files. Do not rely on a guessed page count.
3. Include only distinct Spanish and French page URLs under `/es/` and `/fr/`.
4. Apply the exact exclusions above.
5. Deduplicate by normalized absolute URL and report the resulting total, language counts, and exact URL list before/with findings.
6. If sitemap and repository disagree, report each discrepancy explicitly. Do not silently omit or invent pages.

## Inspection checklist

For every eligible page, inspect:

1. **Existence and response:** source file exists; if safe public HTTP access is available, check live status, redirect chain, and final URL. Clearly distinguish local-source results from live results. Do not infer HTTP status from source files.
2. **Robots/indexability:** page robots meta directives; relevant robots.txt rules; accidental `noindex`, `nofollow`, blocked paths, or conflicting directives.
3. **Canonical:** absolute/relative form, self-reference, target existence, and consistency with the intended language URL and sitemap.
4. **Hreflang:** `en`, `es`, `fr`, and `x-default`; valid target URLs, reciprocal alternate sets, and consistency with corresponding language pages.
5. **Sitemap:** inclusion exactly once, URL correctness, alternate-language annotations, and `lastmod` only where source history provides evidence to assess accuracy.
6. **Localization and encoding:** correct HTML `lang`, UTF-8 declaration and actual encoding, mojibake/corrupted characters, missing or obviously untranslated title/description/headings, and material language mismatch.
7. **Metadata:** missing/duplicated titles or descriptions, obvious truncation, malformed markup, or material quality issues. Do not treat subjective style preferences as indexing defects.
8. **Internal discovery:** relevant same-language internal links from homepage, navigation, category pages, or related pages. Identify orphan pages and weak discovery paths with evidence. Do not count hreflang alone as an internal link.
9. **Other technical barriers:** malformed links, redirect loops, broken canonical/hreflang targets, accidental authentication or soft-404 patterns, and other directly evidenced crawl/indexing obstacles.

Inspect shared files only where needed (for example sitemap, robots.txt, shared navigation, language switcher, templates). Avoid unrelated site-wide audits and do not repeat HANDOFF-003 or HANDOFF-004 page inspections.

## Evidence and reporting

- Provide the exact total eligible URL count and language split derived from the current sitemap/repository.
- Provide a compact page-by-page table with language, page type, exact URL, source path, and result.
- Separate confirmed defects, non-blocking observations, and items not verifiable from available evidence.
- For each confirmed defect, include exact evidence (file path and line/selector where possible), severity, likely indexing impact, and a minimal recommended correction. Do not implement it.
- Clearly identify any possible overlap with the unknown 8 December GSC batch as **submission overlap unknown**; do not claim a page was or was not submitted.
- State what was checked live versus locally.
- Do not claim actual Google indexing status from repository or HTTP checks. No GSC access is authorised for this task.
- End with final Git status and confirm no files changed.

## Strict restrictions

- Read-only only. Do not edit, create, delete, rename, format, or restore files.
- Do not switch branches, create worktrees, commit, push, merge, open PRs, or deploy.
- Do not access Google accounts, Search Console, analytics accounts, credentials, tokens, cookies, or secrets.
- Do not submit URL Inspection requests or perform any action against Google.
- Do not install packages or run unrelated audits.
- Do not repeat the full multilingual validator unless a specific finding makes it necessary.
- Do not claim that Google has indexed or not indexed a page based only on repository source.
- Do not repeat the page-level inspections already completed in HANDOFF-003 and HANDOFF-004.
- Stop after reporting HANDOFF-005. Do not begin another task.

## Required response

Return repository root, branch, HEAD, initial/final Git status, exact eligible URL count and language split, exact URL/source-path inventory, page-by-page findings, confirmed defects with evidence, limitations including unknown GSC submission overlap, and the safest recommended next step. State explicitly that no files were changed and no Google indexing requests were submitted.
