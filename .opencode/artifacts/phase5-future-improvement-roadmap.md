# Phase 5 - Future improvement roadmap

**Status:** Proposed (nothing in this document is implemented)
**Branch context:** work completed on `phase5-multilingual-content-seo-2026-12` from `0f7eb1b`
**Constraint:** every item below needs owner approval before work starts. None of it is a Phase 5 deliverable.

## 1. How this roadmap is ordered

Items are sequenced by **dependency and evidence**, not by expected traffic. The site has no Search Console export, no ranking data and no analytics extract in this workspace, so no item can be justified by measured demand. What can be justified is:

- a defect that Phase 5 found and deliberately did not fix (policy, naming, numeric convention);
- a measurement that is missing and would change decisions (query data, browser rendering);
- work that only makes sense after the measurement exists.

## 2. Phase 6 - measurement and compliance (do first)

| # | Item | Why now | Depends on | Risk if skipped |
|---|---|---|---|---|
| 6.1 | **Search Console query export** for 28 and 90 days, joined to the 168-page map in `phase5-keyword-research-168-pages.md` | Every keyword row in that map is a *page-derived* term, not a searched term. This is the single missing dataset behind the whole phase | Owner grants read access or exports CSV manually | Cannibalization and intent conclusions stay structural guesses; title decisions stay arbitrary |
| 6.2 | **micro1 disclosure decision** (wording and placement) | The only undisclosed commercial element on the site: 162 pages, `rel="sponsored"`, no reader-facing text | Owner states the actual relationship | Highest compliance exposure in the policy review |
| 6.3 | **EEA/UK consent position for AdSense** | AdSense and GA4 run on 165 pages with no CMP in the repository | Owner confirms AdSense dashboard configuration | Standing compliance exposure; not visible from code |
| 6.4 | **Native proofreading of the 12 changed pages** | Spanish and French additions were written by a model and have not been read by a native speaker | Budget for a reviewer | Commercial wording (premium, delivery, refunds) could read awkwardly or ambiguously |
| 6.5 | **Browser test harness** (`package.json` + Playwright install) | `tests/browser-smoke.spec.cjs` and `tests/full-site-browser-audit.spec.cjs` exist but cannot run | Owner approves dependency install | No rendering, responsive, console or keyboard check is possible; the new password table is unverified visually |

## 3. Phase 6 - small content decisions that unblock consistency

| # | Item | Scope | Recommendation |
|---|---|---|---|
| 6.6 | **Numeric convention**: dot decimals everywhere, or locale-correct commas per language | 14 ES/FR pages plus calculator output formatting | Pick one rule and apply it in one batch. Dot decimals match the calculators' `en-US` output and are already used on fee, SIP, loan and unit pages; commas are correct Spanish/French typography. This is a product decision, not an SEO one |
| 6.7 | **Spanish opening `¿`** | 288 question sentences across 56 ES pages | Either keep the convention explicitly (document it) or restore the marks in one reviewable batch. Leaving it undocumented means each future editor re-litigates it |
| 6.8 | **Percent spacing** (`2,9 %` vs `2,9%`) | 61 vs 26 occurrences in ES/FR | Low value; fold into whichever batch touches those pages for another reason. Do not run a standalone sweep |
| 6.9 | **"AI" in product names** (`AI Bio Generator`, grammar checker H1) | 6 pages + `sitemap.xml` + hreflang if URLs change | Keep the URLs, adjust the visible claim to "template-based bio generator" only if the owner wants the name to match the mechanism. A URL rename is a release with 301s, not a maintenance edit |
| 6.10 | **Four titles over 60 characters** | `blog-love-calculator`, `blog-math-sprint`, `blog-wordstorm`, `fr/blog-word-scramble` | Wait for impression/CTR data from 6.1. Rewriting without it is guesswork |

## 4. Phase 7 - structural and content expansion (only with evidence)

| # | Item | Condition for starting |
|---|---|---|
| 7.1 | **Games hub page** | Only if 6.1 shows queries landing on game pages without a common entry point. Creating a page adds a URL, a sitemap entry and three language versions |
| 7.2 | **Contextual links from game articles to the giveaway** | Only if the giveaway becomes a recurring campaign. Seasonal pages should not accumulate permanent editorial links |
| 7.3 | **Visible breadcrumbs on tool pages** | Only if the owner accepts a layout change on 75 pages. `BreadcrumbList` schema already exists, so the gain is navigational, not structured-data |
| 7.4 | **New tool or article topics** | Only from query data showing demand the site does not serve. No topic should be added because a competitor has it |
| 7.5 | **Internal linking depth review** | The graph is already dense (median 58 inbound links). More links are not the constraint; anchor relevance might be. Measure before editing |
| 7.6 | **Localisation of pages that are EN-only** | None found: all 56 topics exist in three languages. If new topics are added, they must ship in triplets or not at all, because `validate-multilingual.js` enforces parity |

## 5. Explicitly not recommended

| Idea | Why not |
|---|---|
| Adding FAQ schema to pages without visible Q&A | The audit enforces parity; inventing Q&A to win rich results is exactly the pattern Google penalises |
| Adding `AggregateRating` to tool pages | No ratings exist. Fabricating them is prohibited by policy and by Google's structured-data guidelines |
| Padding short tool pages to a word target | `contact.html` and `color-converter.html` are short because the task is short. Padding pushes the tool below the fold |
| Mass machine translation of new articles | The three-language parity rule means every new page is three pages; low-quality translation multiplies the defect by three |
| Adding more footer links | 7,452 internal anchors is already dense; further expansion dilutes |
| Buying or exchanging backlinks | Prohibited by policy and ineffective as a strategy |
| Rewriting legal pages to "improve SEO" | Legal text is not a ranking lever and the risk of changing meaning is high |

## 6. Suggested sequence

```
6.1 Search Console export  ──┬──> 6.10 title decisions
                             ├──> 7.1 games hub decision
                             └──> 7.4 new topic decisions
6.2 micro1 disclosure  ──────────> one batch, three languages
6.3 AdSense consent  ────────────> dashboard action, no code
6.4 native proofreading  ────────> corrections batch
6.5 browser harness  ────────────> 7.3 layout decisions become testable
6.6 / 6.7 / 6.8  ────────────────> one numeric-and-punctuation batch
```

## 7. Effort estimate, stated honestly

No estimate in hours is given, because the effort depends on decisions not yet taken (how many of the 288 Spanish sentences the owner wants changed, whether the micro1 disclosure goes in the footer or the policy, whether native review covers 12 pages or 168). What can be said:

- 6.2, 6.6, 6.8 are small, mechanical, low-risk batches.
- 6.1 and 6.5 are setup work with no site change at all.
- 6.4 and 7.4 are the only items that need outside people.
- 7.3 is the only item that changes layout.

## 8. What Phase 5 leaves in good shape

- 168 pages with unique titles and descriptions, valid canonicals and full hreflang.
- 0 orphan pages, 0 broken internal links, 0 invalid JSON-LD.
- 72 FAQ pages whose schema matches their visible text.
- Four topics that now explain their own mechanism and limits.
- Two Spanish register defects corrected; one translation-completeness gap closed.
- A verified pre-edit snapshot and a per-batch revert list.

That is the baseline the roadmap builds on. None of it is claimed to be complete or permanent; it is the state of the branch at `93f71b6`.
