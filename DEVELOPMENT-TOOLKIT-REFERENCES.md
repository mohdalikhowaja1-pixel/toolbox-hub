# MyToolX Free Development Toolkit

Last reviewed: 2026-12-06  
Purpose: a curated reference list for visual refinement, browser QA, technical crawling, performance and SEO analysis.

This is a development reference, not a runtime dependency list. The repositories are linked here for selective use when a task benefits from them. No third-party source code has been copied into MyToolX, no external tool has been installed on the production site, and no paid API or service is authorized by this document.

## Visual design and frontend quality

| Repository | License / cost note | Best use in MyToolX | Adoption decision |
|---|---|---|---|
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0; free | Design critique, hierarchy, spacing, typography, responsive layout, accessibility and visual consistency in an existing codebase | Primary design-review reference. Apply selectively; preserve MyToolX identity. |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Public repository; check current license and install requirements before vendoring or redistributing | Strong art direction, polished landing pages, imagery and restrained motion | Experimental reference only. Do not allow it to replace the established brand or redesign every page. |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Public repository; check the current license before copying files | Micro-interactions, animation review, mobile-native details, layout-shift prevention and UI stress testing | Use selected skills only when a specific issue exists. Avoid unnecessary animation. |
| [microsoft/playwright](https://github.com/microsoft/playwright) | Apache-2.0; free open-source browser automation | Browser regression, language switching, forms, responsive viewport checks, screenshots and traces | Already integrated in the MyToolX development QA setup. Keep the existing stack; do not add a duplicate test framework. |

## Technical SEO crawling and page audits

| Repository | License / cost note | Best use in MyToolX | Adoption decision |
|---|---|---|---|
| [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) | Apache-2.0; free | Repeatable page-level performance, accessibility, best-practice and SEO lab audits | Primary performance audit engine. Run locally or in a manually approved workflow. |
| [harlan-zw/unlighthouse](https://github.com/harlan-zw/unlighthouse) | MIT; free; current README requires Node.js 22.18+ | Site-wide Lighthouse sampling and a browsable report across the 168-page site | Recommended for a bounded, local full-site performance review. Do not add an automatic workflow. |
| [GoogleChrome/lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci) | Apache-2.0; free | Compare Lighthouse results and guard performance budgets over time | Optional future CI integration. Keep manual-only unless the owner explicitly approves a workflow change. |
| [StJudeWasHere/seonaut](https://github.com/StJudeWasHere/seonaut) | MIT; free, self-hosted Go/MySQL application | Deep technical SEO crawl for broken links, redirects, duplicate/missing metadata and heading problems | Useful for occasional deep audits, but heavier to host than a CLI tool. Not a website dependency. |
| [octopusOn/seo-crawler](https://github.com/octopusOn/seo-crawler) | MIT or Apache-2.0 per repository README; local crawling is free; external search APIs are optional | Desktop crawl with JavaScript rendering, hreflang, redirect chains, sitemap checks and crawl comparison | Strong Windows-friendly manual crawler candidate. Avoid optional paid API credits. |
| [PhialsBasement/LibreCrawl](https://github.com/PhialsBasement/LibreCrawl) | MIT; free open source | Desktop/self-hosted crawl, internal/external link extraction, rendered-page analysis and CSV/XLSX exports | Good alternative to SEOnaut; choose one crawler for a given audit rather than running several overlapping crawls. |
| [crawlseo/crawlseo](https://github.com/crawlseo/crawlseo) | MIT; self-hosted core is free; keyword/backlink providers are optional BYOK | GSC dashboard, site crawler, Core Web Vitals and opportunity tracking | Useful architecture/reference, but its richer keyword and backlink data requires an external provider key. Do not add a paid provider. |
| [eliasdabbas/advertools](https://github.com/eliasdabbas/advertools) | MIT; free Python library | Scripted sitemap/robots analysis, crawl exports, internal-link analysis, text extraction and keyword-list processing | Recommended for targeted offline analysis and repeatable CSV reports. Do not treat generated suggestions as verified search volume. |

## Recommended MyToolX operating sequence

1. **Source integrity:** run the existing scripts/validate-multilingual.js locally or through the existing manual-only workflow after explicit approval. It checks the 168-page language structure and key SEO relationships.
2. **Browser behaviour:** use the existing Playwright tests for language switching, responsive widths, CV Maker and representative tool interactions. The existing workflow is manual-only; do not dispatch it without warning the owner first.
3. **Visual and accessibility review:** use Impeccable principles, then run axe checks and Lighthouse. Make small, reversible changes rather than a site-wide redesign.
4. **Performance coverage:** use Lighthouse for representative URLs and Unlighthouse for a bounded site-wide scan. Compare mobile and desktop separately and keep reports outside production assets.
5. **Technical crawl:** use one crawler per review (OctopusOn, SEOnaut or LibreCrawl). Respect robots.txt, crawl slowly, avoid repeated unnecessary full crawls and export findings before editing.
6. **SEO opportunity analysis:** use Search Console query/page data as the first-party evidence source. Combine it with Google Autocomplete and Google Trends for topic discovery. Use Advertools for clustering, content and internal-link analysis.
7. **Indexing:** keep sitemap and canonical checks in Search Console. Use URL Inspection selectively because it consumes quota. IndexNow can help participating engines such as Bing; it is not a way to force Google indexing.
8. **Backlinks:** use prospect research and a manual outreach tracker. A crawler can discover links but cannot create legitimate editorial backlinks. Never buy links, use automated spam submissions or promise rankings.

## Cost and safety rules

- Zero additional budget until MyToolX earns revenue, unless the owner explicitly approves an expense.
- Do not use paid DataForSEO, SerpApi, proxy, browser automation, hosted crawler or backlink credits.
- Do not copy entire third-party skills or source files into MyToolX without checking the current repository license and attribution requirements.
- Do not add runtime dependencies just to use a development audit tool.
- Do not add push, pull-request or scheduled GitHub Actions triggers. The existing workflows must remain manual-only to prevent unwanted failure-email noise.
- Do not change app/game logic, IDs, event handlers, analytics, AdSense, consent behaviour, the language switcher or the established brand as a side effect of a design or SEO tool.
- Do not touch main, the publishing branch, GitHub Pages settings or the live website without explicit release approval.

## Key limitation

Open-source software can crawl and inspect MyToolX for free, but it cannot guarantee Google indexing, create search demand, supply reliable keyword-volume data without a data provider, or generate legitimate backlinks automatically. Search Console, useful content, technical accessibility, crawl discovery and earned references remain the core growth process.
