# MyToolX indexing priority plan — 11 December 2026

## Purpose and scope

This is a manual Google Search Console URL Inspection shortlist for the 168-page multilingual site. The list is prioritized by core product intent, usefulness and strategic importance. It is **not a measured popularity ranking**; actual demand and performance should be confirmed from Search Console and GA4.

The current automated live audit verified that all 168 sitemap URLs return HTTP 200 and pass the tested canonical, language, hreflang and noindex checks. This does not prove Google has indexed them. Only Search Console's Google Index view can confirm indexed status and report Google's selected canonical.

## First priority: core English landing pages

Inspect these first. Request indexing only if the Google Index view says the URL is not indexed, or if an important recent update is not reflected in Google's indexed version.

1. https://mytoolx.org/
2. https://mytoolx.org/qr-code-generator.html
3. https://mytoolx.org/grammar-checker.html
4. https://mytoolx.org/cv-maker.html
5. https://mytoolx.org/fee-calculator.html
6. https://mytoolx.org/loan-emi.html
7. https://mytoolx.org/sip-calculator.html
8. https://mytoolx.org/image-compressor.html
9. https://mytoolx.org/json-formatter.html
10. https://mytoolx.org/password-generator.html
11. https://mytoolx.org/unit-converter.html
12. https://mytoolx.org/ai-bio-generator.html

## Second priority: Spanish and French core pages

13. https://mytoolx.org/es/
14. https://mytoolx.org/fr/
15. https://mytoolx.org/es/qr-code-generator.html
16. https://mytoolx.org/fr/qr-code-generator.html
17. https://mytoolx.org/es/grammar-checker.html
18. https://mytoolx.org/fr/grammar-checker.html
19. https://mytoolx.org/es/cv-maker.html
20. https://mytoolx.org/fr/cv-maker.html

## Third priority: supporting search-intent guides

Submit or inspect these after the core pages, especially when their related tool page is indexed and internally linked.

- https://mytoolx.org/blog-qr-codes.html
- https://mytoolx.org/blog-cv-guide.html
- https://mytoolx.org/blog-grammar-guide.html
- https://mytoolx.org/blog-freelance-finance.html
- https://mytoolx.org/blog-json-tools.html
- https://mytoolx.org/blog-loan-emi.html
- https://mytoolx.org/blog-sip-investing.html

## Google Search Console procedure

1. Open the verified MyToolX property in Search Console.
2. Paste one complete URL into the top URL Inspection bar.
3. Read the Google Index result first. If it says “URL is on Google”, do not request indexing again unless an important change needs recrawling.
4. If it says “URL is not on Google”, record the exact Page indexing reason before taking action.
5. Run Test Live URL. Confirm crawl allowed, successful fetch, indexing allowed, and the intended canonical URL.
6. If the live test is eligible and the underlying issue is resolved, click Request indexing.
7. Record the result and date in a tracking sheet. Avoid repeatedly submitting the same URL.
8. In the Sitemaps report, submit https://mytoolx.org/sitemap.xml if it is not already listed. Confirm the read status and discovered URL count, then monitor the Page indexing report by sitemap.

Google's own guidance recommends URL Inspection for a small number of URLs and sitemap submission for larger sets. Requests do not guarantee indexing, and the daily inspection/request quota is property-specific.

## Compliance and policy pages after approved deployment

These are not popularity targets, but they deserve URL Inspection after the privacy-title updates are deployed:

- https://mytoolx.org/privacy.html
- https://mytoolx.org/es/privacy.html
- https://mytoolx.org/fr/privacy.html

The current live privacy-page bodies contain the LanguageTool disclosure, optional AI processing, community/campaign data handling, analytics and advertising information, and the campaign prize-delivery timing. However, the live title tags do not currently match the safe publishing branch's updated titles. Inspect these pages again after the approved release before requesting recrawling.

## Bing and other participating engines

- Use Bing Webmaster Tools URL Submission for manual Bing submissions.
- Prefer IndexNow for new or materially updated URLs; verify the IndexNow key and submission status in Bing Webmaster Tools.
- IndexNow is not a Google indexing request and does not replace Google's sitemap or URL Inspection workflow.

## Do not use

Do not use Google's Indexing API for ordinary MyToolX tools, calculators or blog pages. Google's published eligibility is limited to JobPosting pages and livestream pages with the required BroadcastEvent/VideoObject structured data.

## Record each URL's status

For each inspected URL, record:
- Google Index status
- Page indexing reason if not indexed
- Last crawl date
- Crawl allowed / page fetch / indexing allowed
- User-declared canonical
- Google-selected canonical
- Live test result
- Request indexing submitted (yes/no and date)

Do not label a URL indexed merely because it returned HTTP 200 or was accepted into the indexing request queue.


## Post-merge checkpoint — 12 December 2026

PR #15 was merged into `safe-maintenance-audit` at commit `f4592ce3d8dafbf78a8af5785b59699f79397fec`. A pre-merge rollback branch is available at `backup/safe-maintenance-audit-before-pr15-2026-12-12`, pointing to `b03bb7190de0e5f9509d131fad4f146a4e9b5b35`.

The 168-page automated checks and indexing shortlist above remain valid as pre-merge evidence. They do not establish Google indexing or prove a production deployment succeeded. Before requesting recrawling for updated metadata, first verify that the relevant changes are live on https://mytoolx.org. Check the GitHub Pages / publishing workflow status associated with merge commit `f4592ce3d8dafbf78a8af5785b59699f79397fec`. No Search Console account was accessed by the assistant.
