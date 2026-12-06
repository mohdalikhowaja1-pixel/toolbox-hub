# MyToolX scoped release candidate

Date: 2026-12-06

## Branch and release safety

- Candidate branch: `release-audit-fixes-2026-12`
- Base publishing branch: `safe-maintenance-audit`
- Base commit: `833540278c1e26e2052e41a8732d156cf548f365`
- Source of reviewed corrections: `multilingual-expansion`
- This branch is a release candidate only. It is not the publishing branch.
- No pull request has been opened, no merge or deployment has occurred, and GitHub Pages settings and `main` remain unchanged.
- Do not merge the full development branch. The development and publishing branches are heavily diverged.

## Files included

- `styles.css`
- `index.html`, `es/index.html`, `fr/index.html`
- `cv-maker.html`, `es/cv-maker.html`, `fr/cv-maker.html`
- `premium.html`, `es/premium.html`, `fr/premium.html`
- `terms.html`, `es/terms.html`, `fr/terms.html`
- `blog.html`, `es/blog.html`, `fr/blog.html`

## Corrections in this candidate

### Accessibility contrast

- Homepage amber primary CTA uses `#b45309` with hover `#92400e`, white text and a visible focus outline.
- Homepage green referral CTA uses `#047857` with darker hover `#065f46`.
- CV Maker uses scoped dark-red danger text, dark-indigo proofread text and a dark-green referral background.
- No app/game logic, IDs, event handlers or calculations were changed.

### Premium showcase and structured data

- Premium pages now describe a showcase and email enquiry process, not an online checkout or one-time digital purchase.
- Prices are labelled indicative; five showcase items use email enquiry actions and custom work uses an email request.
- Removed Buy Now labels, one-time-purchase claims and crossed-out comparison prices.
- English, Spanish and French CollectionPage structured data retains ItemList/Thing entries and no longer marks collection items as Product or Offer.
- Spanish and French collection item descriptions are localized.

### Terms

- Terms pages explain that scope, final price, payment method, delivery schedule and revisions are agreed individually by email.
- Digital delivery only; no physical shipping and no direct online checkout.
- No monetary refunds for digital products or custom work to the extent permitted by law; custom project payments become non-refundable once work starts, subject to mandatory consumer rights.
- Campaign-specific privacy wording outside sections 4 and 5 was preserved from the publishing branch.

### Blog collection schema

- Replaced incomplete Article stubs in the three blog listing pages with a CollectionPage mainEntity ItemList.
- Each list contains 24 ordered ListItem entries with the actual article URLs.

## Static verification completed

- Premium pages: two JSON-LD blocks each parse; zero Product and zero Offer types; no Buy Now, one-time-purchase or crossed-out-price wording; six email enquiry links per page; indicative-price labels; one canonical and one H1.
- Blog listing pages: CollectionPage and ItemList present; 24 entries per language; valid JSON-LD; one canonical, one H1 and four hreflang links per page.
- Terms pages: one canonical, one H1 and four hreflang links per page; updated showcase, delivery and refund sections are present.
- Homepages and CV Maker pages: expected accessibility classes and CSS rules are present; one canonical and one H1 per page.
- Static contrast calculation: white on `#b45309` is 5.02:1; white on `#92400e` is 7.09:1.

## Still required before release

- Fresh full 168-page static validator on this exact candidate.
- Browser/Playwright and axe regression, including the six homepage/CV Maker representative pages.
- Targeted app/game runtime checks beyond the representative CV Maker tests.
- Live HTTP, sitemap, canonical and hreflang verification after an approved deployment.
- Complete native-language editorial proofreading.
- Legal review of the Terms wording for the jurisdictions where MyToolX serves customers.

The Playwright workflow is manual-only and has not been run for this candidate. Do not trigger it without the owner's explicit approval. No paid service or API was used.

## Release gate

Do not merge or deploy this candidate until the owner explicitly approves. Once QA is complete, present the exact changed-file list, validation results and deployment target for final approval.


## Spanish punctuation cleanup added — 2026-12-06

- Rechecked all 56 Spanish HTML pages on the publishing-base candidate. The old publishing source contained 169 occurrences of the unwanted `¿` character across 31 pages.
- Removed only the `¿` character from those 31 files; surrounding text and source logic were left unchanged.
- Re-fetched and checked all 56 Spanish HTML pages after the edits: **zero remaining occurrences**.
- This is source-level verification; it does not replace browser testing or native-language proofreading.


## Sitemap and contrast verification — 2026-12-06

- Rechecked the release candidate's sitemap against the recursive repository tree: 168 unique URLs, 56 English, 56 Spanish and 56 French; all 168 target HTML files exist; zero duplicate URLs; every sitemap URL block has four alternate declarations.
- Rechecked all 56 Spanish HTML files after punctuation cleanup: zero remaining `¿` characters.
- Calculated text/background contrast ratios for the candidate styles:
  - White on amber default `#b45309`: 5.02:1
  - White on amber hover `#92400e`: 7.09:1
  - White on green default `#047857`: 5.48:1
  - White on green hover `#065f46`: 7.68:1
  - Dark red `#991b1b` on white: 8.31:1
  - Dark indigo `#3730a3` on indigo-50 `#eef2ff`: 8.88:1
- These are source/inventory and mathematical contrast checks, not a browser/axe accessibility pass.
