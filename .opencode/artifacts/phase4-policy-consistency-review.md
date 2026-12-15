# Phase 4 - Policy and consistency review

| | |
|---|---|
| Branch | `phase4-deepseek-content-seo-2026-12` |
| Baseline | `backup/phase4-pre-deepseek-2026-12-14` = `2ce0147` |
| Commits reviewed | `2a2c0f1` (B1), `e2e11bb` (B2), `d35bc98` (B3) |
| Model | `opencode/deepseek-v4.1-flash-free` (harness-reported identifier) |
| Date | 2026-12-15 |
| Scope | Inspection of the 168 sitemap pages on this branch. One item is left for owner decision and was **not** changed. |

## Purpose

This review checks whether the site's own statements agree with each other and with what the code actually does, in the areas that matter for AdSense eligibility and for reader trust: disclosure of commercial links, content value, data-handling statements, commercial claims, authorship and structured data. It is not a legal review and it does not attempt to predict Google's decisions.

## Result summary

| Area | Evidence inspected | Status |
|---|---|---|
| Affiliate/sponsored link disclosure | 168 pages, all external `<a>` elements | **Action required from owner** - see P1 |
| Fabricated ratings or reviews | All JSON-LD blocks | Consistent - no `AggregateRating` or `Review` markup anywhere |
| Privacy statement vs actual data flows | `privacy.html`, contact form, feedback modal, ad/analytics tags | Consistent |
| Terms vs premium page | `terms.html` (sections 4-5), `premium.html` | Consistent |
| ads.txt vs publisher ID | `ads.txt`, `google-adsense-account` meta | Consistent |
| Finance projections vs code | `sip-calculator.html`, `loan-emi.html`, `fee-calculator.html` | Was inconsistent, **fixed in B3** |
| Translation vs duplicate content | 56 EN/ES/FR triplets, hreflang and canonicals | Consistent |
| Authorship transparency | `about.html`, article schema, bylines | Was inconsistent, **fixed in B3** |
| Content depth | 168 pages, measured word counts | Adequate; see Phase 4 page-by-page audit |

## P1 - Sponsored referral link has no reader-facing disclosure (owner decision required)

**Finding.** A single affiliate-style destination appears on the site: `refer.micro1.ai/referral/jobs?referralCode=...&utm_campaign=job_referral`. It is the header call-to-action labelled "Remote Jobs" and it appears on **162 of the 168 sitemap pages** - including `privacy.html` and `terms.html`. Every other external link on the site is social media, the Chrome extension listing, official documentation (Stripe, PayPal, DOL, Google) or ad-settings pages.

**What is already correct.** The link carries `rel="sponsored noopener"` and `target="_blank"`. That satisfies the machine-readable side: crawlers are told it is a paid or compensated link.

**What is missing.** There is no reader-facing statement anywhere. `privacy.html`, `terms.html`, `about.html` and `index.html` contain no wording about affiliate links, referral programmes or commission. `about.html` says the site "may be supported by clearly labeled advertising and optional premium templates", which does not describe a jobs referral link.

**Why it was not changed.** The Phase 4 brief requires the purpose and compensation arrangement of this link to be established before its wording or presence is touched, and the project policy forbids guessing at commercial relationships. Neither the repository nor the deployed HTML records the arrangement, so any disclosure sentence would itself be an unverified claim.

**Options for the owner.** In ascending order of involvement:

1. Keep the link and add one factual sentence where a reader would look - either a line in the footer near the link, or a short paragraph in `privacy.html` and `terms.html`. The sentence must be written by someone who knows whether compensation exists and in what form.
2. Keep the link but remove it from `privacy.html` and `terms.html`, where a commercial call-to-action sits next to policy text.
3. Remove the link if there is no compensation arrangement; `rel="sponsored"` would then also be inaccurate.

**Nothing above was implemented.** The link is unchanged on all 162 pages.

## P2 - Ratings and reviews are not fabricated

No page carries `AggregateRating` or `Review` structured data (0 of 168), and the visible feedback feature asks readers for input rather than displaying invented scores. This matches the policy requirement not to create fake ratings or reviews.

## P3 - Privacy statement matches the actual data flows

`privacy.html` (1,442 words) states that: many tools process content in the browser; the contact form is transmitted to Web3Forms; community feedback and reviews go to a separate Google Apps Script endpoint; Google Analytics is configured; and Google AdSense code is included "for potential advertising", with advertising partners possibly using cookies.

Those statements match the markup: `contact.html` posts to `api.web3forms.com`, the feedback modal calls a Google Apps Script endpoint, and the analytics and AdSense tags are present. The word "potential" is honest - it does not claim ads are currently running.

## P4 - Terms and premium page agree

`terms.html` states that tools are free, that premium templates and custom work are separate offerings, that there is no direct online checkout, and that refunds are not offered to the extent permitted by law. `premium.html` shows prices marked "Indicative price" and directs buyers to enquire by email. No page promises checkout, instant delivery or a refund. The three documents agree.

## P5 - ads.txt matches the publisher ID

`ads.txt` contains `google.com, pub-3410254230554312, DIRECT, f08c47fec0942fa0`, and the `google-adsense-account` meta tag on the pages uses `ca-pub-3410254230554312`. The publisher identifiers match.

## P6 - Finance calculators: scope now stated (fixed in B3)

Before B3, `sip-calculator.html` and `loan-emi.html` (EN/ES/FR) showed projections with no statement of what the numbers exclude. The scripts were read to establish the facts:

- SIP: `futureAdvance = advance * (1 + i)^n` and `futureSip = monthly * ((1 + i)^n - 1) / i` with `i = rate/12`; no step-up, no fees, no tax, and `wealthGain` is floored at zero.
- Loan EMI: `emi = P * r * (1 + r)^n / ((1 + r)^n - 1)`, falling back to `P / n` at a zero rate; no processing fee, insurance or prepayment charge.

Each page now carries a short note stating exactly those limits, including the fact that a loss scenario is not displayed by the SIP calculator. Nothing in the calculation code was changed. `fee-calculator.html` already carried a comparable statement about USD pricing.

## P7 - Translation is not duplicate content

The 56 Spanish and 56 French pages are translations of their English counterparts, not scraped copies of another site. Every page declares `en`, `es`, `fr` and `x-default` alternate links, every canonical points to its own path (0 mismatches across 168 pages), and the Spanish and French pages are not shortened versions - they are consistently as long as, or longer than, the English originals. That is the pattern hreflang exists to describe.

## P8 - Authorship was mislabelled as an organisation (fixed in B3)

All 72 article pages declared the author as an `Organization` whose name was a person, `Muhammad Ali Khowaja`, while `about.html` identifies that person as the site's independent author. The author node is now `Person` with the matching about-page URL, and `publisher` remains `Organization`. No other structured-data field changed.

## P9 - Structured data does not overstate the site

`Offer` markup was checked for prices and currency; `premium.html` itself carries only `CollectionPage` and `BreadcrumbList`, so no price is asserted in structured data that a reader cannot see. No `FAQPage` block exists without matching visible questions, and the FAQ parity audit confirms all three languages carry the same question count per page.

## Residual items that remain open

| Item | Why it is open |
|---|---|
| Referral-link disclosure (P1) | Needs the owner's knowledge of the compensation arrangement. |
| Live ad behaviour | AdSense "potential advertising" was not verified against the live site; this review only covers the source on this branch. |
| Browser-level rendering | Not executed - no `node_modules` and no approval to install Playwright locally. |
| Native-speaker review of ES/FR edits | Not performed. Edited Spanish and French sentences are grammatically conservative but have not been checked by a native reviewer. |
| Legal sufficiency of terms/refunds | Out of scope for an engineering review; the wording is internally consistent, which is not the same as legally sufficient. |
