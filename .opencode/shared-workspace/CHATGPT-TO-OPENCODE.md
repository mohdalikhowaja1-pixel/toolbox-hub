# ChatGPT → OpenCode

**Current task:** HANDOFF-003  
**Status:** READY  
**Scope:** Read-only SEO source inspection for one multilingual tool page  
**Branch:** `chatgpt-opencode-bridge-2026-12`

## Objective

Inspect the English, Spanish, and French source pages for the **Freelance Fee & Rate Calculator** and identify any confirmed technical SEO or discoverability issue that could affect crawling or indexing.

## Instructions

1. Reconfirm repository root, active branch, and initial Git status.
2. Locate the exact English, Spanish, and French calculator page paths from the repository and sitemap. Do not assume filenames.
3. For those three pages, inspect:
   - Presence and correctness of canonical URL.
   - Hreflang annotations for `en`, `es`, `fr`, and `x-default`, including reciprocal consistency across the three pages.
   - Robots meta directives and any relevant robots.txt rules.
   - Inclusion and URL correctness in sitemap.xml.
   - Localized title and meta description, including obvious language mismatch or duplication.
   - Internal links that make each page discoverable from relevant language navigation or tool/category pages.
4. Check only the directly relevant source files and report exact file paths and line numbers where possible.
5. Separate confirmed defects from observations and items that cannot be verified from local source.
6. Recheck Git status and confirm no files changed.

## Strict restrictions

- Read-only investigation only. Do not edit, create, delete, rename, format, or restore files.
- Do not switch branches, create worktrees, commit, push, merge, open PRs, or deploy.
- Do not access Google accounts, Search Console, analytics accounts, credentials, tokens, cookies, or secrets.
- Do not install packages or run unrelated audits.
- Do not repeat the full multilingual validator unless a specific finding makes it necessary.
- Do not claim that Google has indexed or not indexed a page based only on repository source.
- Keep the task limited to these three language versions of this one calculator.

## Required response

Return repository root, branch, initial/final Git status, the three exact page paths, findings for each checklist item, confirmed defects with evidence, and the safest recommended next step. State explicitly that no files were changed.

Stop after HANDOFF-003. Do not begin another task.
