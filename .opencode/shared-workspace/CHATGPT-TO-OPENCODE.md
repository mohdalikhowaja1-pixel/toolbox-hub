# ChatGPT → OpenCode

**Current task:** HANDOFF-004  
**Status:** READY  
**Scope:** Read-only SEO and discoverability inspection of 20 Spanish and French URLs  
**Branch:** `chatgpt-opencode-bridge-2026-12`

## Objective

Prepare the next Google indexing batch by checking the Spanish and French source pages for 10 selected page types. Identify only confirmed technical or discoverability blockers. This is a repository-source inspection only; do not submit indexing requests.

## Exact page selection

Use the sitemap and repository to resolve the exact URLs and source paths for both `/es/` and `/fr/` versions of these 10 page types:

1. Premium
2. Blog
3. Love Calculator
4. Word Scramble
5. Reaction Time Test
6. Math Sprint
7. Wordstorm
8. Typing Test
9. Image Compressor
10. Text Suite

This should produce 20 exact URLs, 10 per language. Do not guess filenames or URL paths. If a page type does not have a distinct Spanish or French URL, report that fact and do not substitute an unrelated page. Record the exact sitemap URL and source path for every page inspected.

## Inspection checklist

For each of the 20 pages, inspect:

1. HTTP-independent source indexability signals: robots meta directives, relevant robots.txt rules, and any noindex/nofollow directives.
2. Canonical URL: absolute/relative form, self-reference, and consistency with the sitemap.
3. Hreflang: `en`, `es`, `fr`, and `x-default`; reciprocal language alternates where corresponding pages exist.
4. Sitemap inclusion and URL correctness, including alternate-language annotations if present.
5. Localized title and meta description: missing values, obvious language mismatch, duplication, malformed encoding, or clearly truncated text.
6. Internal discoverability: at least one relevant same-language internal link from navigation, category, homepage, or another appropriate page. Record the linking source and line where practical.
7. Page-specific issues that could materially affect crawlability or indexing. Do not turn stylistic preferences into defects.

Inspect only the 20 selected pages and directly relevant shared files (for example sitemap, robots.txt, shared navigation or language-switcher source). Avoid a site-wide audit.

## Evidence and reporting

- Start by recording repository root, active branch, HEAD, and initial Git status.
- Use exact file paths and line numbers where possible.
- Report all 20 pages in a compact table with language, page type, exact URL, source path, and result.
- Separate confirmed defects, non-blocking observations, and items that cannot be verified from local source.
- For every claimed defect, include the evidence and explain its likely indexing impact.
- End by rechecking Git status and confirming no files changed.
- If any of the 20 exact pages cannot be located, list it as NOT FOUND rather than inventing a replacement.

## Strict restrictions

- Read-only investigation only. Do not edit, create, delete, rename, format, or restore files.
- Do not switch branches, create worktrees, commit, push, merge, open PRs, or deploy.
- Do not access Google accounts, Search Console, analytics accounts, credentials, tokens, cookies, or secrets.
- Do not submit URL Inspection requests or perform any action against Google.
- Do not install packages or run unrelated audits.
- Do not repeat the full multilingual validator unless a specific finding makes it necessary.
- Do not claim that Google has indexed or not indexed a page based only on repository source.
- Do not repeat HANDOFF-003's fee calculator inspection.
- Stop after reporting HANDOFF-004. Do not begin another task.

## Required response

Return repository root, branch, HEAD, initial/final Git status, the exact 20 URLs and source paths, page-by-page findings, confirmed defects with evidence, limitations, and the safest recommended next step. State explicitly that no files were changed and no Google indexing requests were submitted.
