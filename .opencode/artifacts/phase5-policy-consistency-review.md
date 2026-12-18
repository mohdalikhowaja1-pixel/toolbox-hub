# Phase 5 - Policy consistency review

**Status:** Implemented (review complete, two content pages aligned; legal text deliberately unchanged)
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803`
**Policy pages:** `privacy.html`, `terms.html` (EN/ES/FR), plus the notices on individual tools

## 1. What was checked

Every claim a visitor can rely on was compared with what the code actually does:

| Claim type | Source checked |
|---|---|
| "Processed in your browser" | The page script: does it call `fetch`, `XMLHttpRequest` or an external endpoint? |
| "We do not store your text" | Absence of storage calls plus the external processor named on the page |
| Ad and analytics statements | `adsbygoogle`, `googletagmanager.com/gtag` presence per page |
| "No payment on this website" | Absence of any checkout, cart, Stripe or PayPal integration |
| "No refunds" | `terms.html` section 5, quoted identically on the premium page |
| Giveaway data handling | Entry form fields vs `privacy.html` section 3 |
| Extension data handling | `privacy.html` section 6 vs the extension code |
| No invented ratings or reviews | `aggregateRating` and `Review` schema across 168 pages |

## 2. Data flows found

| Feature | Data sent | Destination | Disclosed on the page | Disclosed in privacy policy |
|---|---|---|---|---|
| Grammar & spelling checker (default) | The submitted text | `api.languagetool.org/v2/check` | Yes (since batch C4) | Yes, section 1, by name |
| Grammar checker, optional AI rewrite | The submitted text | `text.pollinations.ai/openai` | Yes, with the option described as off by default | Yes, as "an AI service" (not named) |
| Community feedback | Name/nickname, country, rating, comment | Google Apps Script endpoint | Yes | Yes, section 2, by provider type |
| Giveaway entry | Name, email, country, sharing link, screenshot | External form/upload service | Yes (entry form notice) | Yes, section 3 |
| Analytics | Page views and interactions | Google Analytics (`G-W8KM3G3BYL`) | Not on the page | Yes, section 5 |
| Advertising | Cookie and device identifiers | Google AdSense (`ca-pub-3410254230554312`) | Not on the page | Yes, section 5 |
| Premium orders | Email, order details, payment confirmation | Email only | Yes (since batch C2) | Yes, section 4 |
| QR extension | Nothing leaves the device | Local only | Yes | Yes, section 6 |
| Remote Jobs button | Nothing (outbound link) | `refer.micro1.ai` | **No** | **No** |

Everything except the last row is disclosed in at least one place a reader can find. The last row is the subject of section 5.

## 3. Claims verified against implementation

| Claim | Verified how | Result |
|---|---|---|
| Password generator uses `crypto.getRandomValues()` | `getRandomInt()` implementation | True |
| Password generator never uploads the password | No network call in `generatePass()` | True |
| Image compressor works without uploading | Canvas-only processing, `toBlob` export | True |
| Grammar checker does not store text | No storage call; text posted per request | True |
| Community board shows real user submissions | Loads `community.js`, which reads the Apps Script endpoint | True (submissions, not seeded reviews) |
| No rating or review schema | 0 `aggregateRating`, 0 `Review` nodes | True |
| Premium page sells nothing directly | No cart, no checkout, no payment SDK anywhere in the repository | True |
| Refunds are not offered | `terms.html` section 5: no monetary refunds to the extent permitted by law | True, and now quoted on the premium page |
| Delivery is digital only | `terms.html` section 4: files delivered electronically, no physical goods | True, and now stated on the premium page |
| Giveaway needs no purchase | Page states "No purchase necessary"; `terms.html` section 3 covers campaigns | True |

## 4. Inconsistencies found and fixed by Phase 5

1. **Premium page showed prices but no purchase path** while the Terms described an email-agreement process. A visitor with buying intent could not tell whether the site takes payment, how delivery works, or what the refund position is. **Fixed** in batch C2: four ordering steps, digital delivery, refund position, and a link to Terms section 5 - all statements copied from the existing Terms, not new policy.
2. **Grammar checker's data destination was only in the privacy policy**, not on the tool that sends the text. **Fixed** in batch C4: the page now states, in order, that LanguageTool receives the text by default, that the optional AI rewrite sends it to the AI provider instead, and that the dictionary fallback stays local.

## 5. Unresolved policy issues (owner decisions)

### 5.1 Sponsored referral link without disclosure

- **What exists:** a header CTA labelled "💼 Remote Jobs →" linking to `refer.micro1.ai/referral/jobs?referralCode=...`, with `target="_blank" rel="sponsored noopener"`, on **162 of 168 pages** (absent on the three community pages and the three giveaway pages).
- **What is missing:** no sentence anywhere tells the reader that the link is a referral or that MyToolX may receive a benefit. `rel="sponsored"` tells search engines, not people.
- **Why Phase 5 did not change it:** the assignment forbids inventing a disclosure or altering/removing the link; the correct wording depends on the actual commercial relationship, which only the owner knows (referral credit, cash commission, or nothing).
- **Proposed wording, for owner approval only:**
  - EN: "The Remote Jobs link in the header is a referral link. If you sign up through it, MyToolX may receive a referral benefit at no extra cost to you."
  - ES: "El enlace Empleos remotos del encabezado es un enlace de referido. Si te registras a través de él, MyToolX puede recibir un beneficio de referido sin coste adicional para ti."
  - FR: "Le lien Emplois à distance dans l'en-tête est un lien de parrainage. Si vous vous inscrivez via ce lien, MyToolX peut recevoir un avantage de parrainage, sans coût supplémentaire pour vous."
- **Placement options:** the privacy policy (new section or an addition to section 1), or a single line in the footer, which would require editing the shared footer on 162 pages.

### 5.2 No cookie consent mechanism for AdSense

- **What exists:** AdSense (`adsbygoogle.js`) and GA4 on 165 pages; no consent management platform, no `fundingchoices` message, no cookie banner in the repository.
- **Why it matters:** Google's EU user consent policy requires a certified CMP for ads served to EEA/UK visitors. This is a compliance question, not an SEO one.
- **Why Phase 5 did not change it:** adding a CMP is a third-party integration and a production change; both require explicit owner approval.
- **Recommendation:** confirm with the owner whether the AdSense account is configured to serve non-personalised ads in the EEA, or add a CMP through the AdSense dashboard (no code change needed in that case).

### 5.3 "AI" in two product names

- `AI Bio Generator` produces text from fixed templates; no model is called.
- The grammar checker's H1 says "AI Grammar & Spelling Checker" while the AI path is optional and off by default.
- The bio page now discloses the mechanism. Renaming a page or URL would break internal links, the sitemap and hreflang, so it is an owner decision.

### 5.4 Minor disclosures not present

| Item | Detail | Risk |
|---|---|---|
| AI provider name | Privacy says "an AI service" without naming `text.pollinations.ai` | Low; naming providers is best practice, not a legal requirement in most jurisdictions |
| Local storage | `localStorage` keys `mtx-theme`, `mtx-reaction-best`, `mtx-wordscramble-best`, `mtx-wordscramble-count` store preferences and scores on the device | Low; no personal data leaves the browser, but the privacy policy does not mention local storage |
| Giveaway submission endpoint | Privacy says "an external form or upload service" without naming it | Low, and deliberately generic |

## 6. What Phase 5 did not do to the legal pages

`privacy.html` and `terms.html` were read but **not edited**, in any language. Changing legal wording needs owner approval, and none of the inconsistencies above can be fixed by an agent guessing the commercial facts.

## 7. Consistency across languages

The three language versions of `privacy.html` and `terms.html` are structurally identical (section count and order), and the premium and grammar-checker additions reference the localised pages (`/es/terms.html`, `/fr/terms.html`). The multilingual validator confirms identical ID sequences, so the legal pages cannot drift into different structures silently.

## 8. Residual risk

1. If the micro1 relationship involves money, an undisclosed sponsored link is the highest-risk item in this review.
2. AdSense without a CMP in the EEA is a standing compliance exposure until confirmed.
3. Legal text is only as good as the facts behind it; the agent cannot verify whether the owner actually deletes giveaway records within 30 days, or whether payment instructions really are sent by email before payment.
4. Policy claims in Spanish and French have the same status as the English text: structurally identical, not reviewed by a lawyer or native speaker.

## 9. Recommendations for Phase 6

1. Owner to decide the micro1 disclosure wording and placement; then apply it on all three languages in one batch.
2. Owner to confirm the AdSense/EEA consent position.
3. Add one sentence about local storage to the privacy policy if the owner wants completeness.
4. If a page is renamed away from "AI", do it in one batch with 301 redirects, sitemap update and hreflang update - that is a release, not a maintenance edit.

## 10. Limitations

- No legal review was performed and none is implied.
- The privacy policy was checked against code behaviour, not against the owner's actual data-handling practice (retention, deletion, sub-processors).
- No tracking script was executed, so the analytics and ads behaviour described here is inferred from the code present in the repository, not observed live.
