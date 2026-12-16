# Phase 5 - Content quality review

**Status:** Implemented (four topics improved in three languages, reviewed against their own source code)
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803`
**Commits:** `ead93c4` (C1), `6631dff` (C2), `3d17843` (C3), `4734c78` (C3a), `2b82def` (C4), `530bc2f` (L1)

## 1. Quality bar used

A page was only changed when all four conditions held:

1. **The addition is true.** Every statement added in Phase 5 was read out of the page's own JavaScript or an existing policy page. No feature, benchmark, user count, testimonial or outcome was invented.
2. **The addition changes a decision the reader can act on.** Parsing rules, data destinations, length limits, delivery terms.
3. **It answers a question the page already raises.** The generator asks for skills but silently drops the sixth; the checker sends text to a third party; the premium page shows prices without a purchase path.
4. **It does not pad.** Pages that were short because the tool is simple were left short.

## 2. Pages reviewed, by evidence type

| Check | Result across 168 pages |
|---|---|
| Exactly one H1 | 168 / 168 |
| Meta description between 70 and 160 characters | 168 / 168 (range 95-160) |
| Title over 60 characters | 4 (listed in section 6) |
| Invalid JSON-LD | 0 |
| FAQPage blocks with visible matching Q&A | 72 pages, parity verified by `scripts/audit-faq-parity.js` |
| AggregateRating or Review schema | 0 pages (no ratings are claimed anywhere) |
| Word count below 400 | 21 pages (see section 5) |

## 3. What changed, with before/after word counts

Counts are body words only (scripts, styles, header, footer, nav and forms excluded), measured with the same extractor for the `0f7eb1b` blob and the current file.

| Page | Before | After | Added |
|---|---|---|---|
| `ai-bio-generator.html` | 314 | 660 | Parsing rules, per-platform output, limits, 2 FAQ items |
| `es/ai-bio-generator.html` | 351 | 712 | same, localised |
| `fr/ai-bio-generator.html` | 369 | 730 | same, localised |
| `password-generator.html` | 321 | 640 | Entropy table, guarantees, limits |
| `es/password-generator.html` | 355 | 695 | same, localised |
| `fr/password-generator.html` | 416 | 762 | same, localised |
| `grammar-checker.html` | 325 | 596 | Data flow, word cap, fix list, language choice |
| `es/grammar-checker.html` | 386 | 688 | same, localised |
| `fr/grammar-checker.html` | 397 | 703 | same, localised |
| `premium.html` | 352 | 591 | Ordering steps, delivery, refund position, 3 Q&A |
| `es/premium.html` | 449 | 726 | same, localised |
| `fr/premium.html` | 455 | 731 | same, localised |

Two Spanish blog pages were corrected for register, not length: `es/blog.html` (1 sentence) and `es/blog-love-calculator.html` (4 occurrences, 2 sentences).

## 4. Claim verification behind each batch

### C1 - AI Bio Generator

Read from `generateBioText()` and the four template functions:

- input is split on `,` `;` `|` and newlines; the first item becomes the role and the next five become skills;
- experience is only read from a number followed by `years` or `yrs`;
- the role is converted to title case;
- LinkedIn output contains three 220-character headlines and an About block; Upwork an overview plus bullets; X one 160-character bio; Instagram a three-line 150-character bio;
- the wording is fixed template text.

The page now says all of this, including the fact that the X and Instagram versions do not adapt to an industry and that the output is a draft. Two new FAQ entries cover the two questions the behaviour provokes (missing experience, ignored skills) and were added to both the visible Q&A and the FAQPage schema.

**Open naming issue:** the page is titled "AI Bio Generator" and the H1 says "Free AI Bio Generator", but no model is called - the text comes from string templates. The page now discloses the mechanism in "Limits Worth Knowing", but the product name and URL still say "AI". Renaming a page or URL would break internal links, sitemap entries and hreflang, so it is recorded as an owner decision rather than changed.

### C2 - Premium page

Read from `terms.html` section 4 and section 5:

- orders are agreed by email; scope, final price, payment method, delivery schedule and revisions are confirmed in writing before payment;
- delivery is digital only, by email or another agreed digital method, no physical goods;
- no monetary refunds for digital products or custom work, to the extent permitted by law.

The page now shows these as a four-step ordering sequence and three purchasing questions, all consistent with the Terms. No payment integration exists or was added; the page states explicitly that there is no checkout on the site, which matches the absence of Stripe, PayPal or any cart markup in the repository.

### C3 / C3a - Password Generator

Read from `generatePass()`:

- four character sets: 26 uppercase, 26 lowercase, 10 digits, 26 symbols = 88 characters;
- one character is drawn from each enabled set, then the remainder from the combined set, then a Fisher-Yates shuffle;
- `getRandomInt()` uses `crypto.getRandomValues()` with rejection sampling above the largest multiple of the alphabet size;
- the length slider runs from 6 to 64 characters, default 16.

The added table (`3.6 × 10^15` combinations and 51.7 bits at length 8, up to `1.7 × 10^62` and 206.7 bits at length 32) is arithmetic on those facts, not a measurement: entropy = length × log2(88) ≈ 6.46 bits per character. The page states that entropy is an upper bound and lists what the tool cannot do (no breach check, no site-specific rules, no memorability).

**Overclaim corrected:** the FAQ answer said length and character mix "prevent automated cracking". It now says they "make guessing attacks slower than short passwords", in the visible copy and in the schema, in all three languages.

### C4 - Grammar Checker

Read from `correctGrammarText()` and `CONFIG`:

- 300-word cap, enforced before any request;
- 11-entry offline dictionary applied to English text before the request;
- LanguageTool (`api.languagetool.org/v2/check`) receives the text by default, 10-second timeout, first suggestion per span applied automatically;
- optional AI rewrite posts to `text.pollinations.ai/openai`, 8-second timeout, five-minute cooldown after a failure, and skips LanguageTool when it succeeds;
- if LanguageTool fails, the dictionary result is returned and labelled "Offline dictionary fallback";
- change list capped at 50 rows; `PREFERRED_VARIANTS` is `en-US,de-DE,pt-PT,ca-ES` and is only sent in auto-detect mode.

All five points are now on the page in plain language, which is also a privacy improvement: the reader can see which third party receives the text in each mode.

## 5. Pages reviewed and deliberately left short

| Page(s) | Words | Why no change |
|---|---|---|
| `contact.html`, `es/contact.html`, `fr/contact.html` | 351 / 365 / 367 | The page is a contact form plus the address; padding it would push the form down |
| `color-converter.html` + translations | 352 / 399 / 396 | The converter is self-explanatory; the useful additions would be colour-space explanations that duplicate `blog-color-tools.html` |
| `prompt-studio.html` + translations | 321 / 360 / 365 | Tool-heavy page with three tabs; its instructions live inside each tab |
| `love-calculator.html` + translations | 336 / 354 / 359 | Entertainment tool; extra copy would imply more seriousness than the numerology premise supports |
| `sip-calculator.html`, `loan-emi.html`, `qr-code-generator.html`, `article-outline.html` | 367-390 | Each already explains inputs and outputs; no verified gap was found |
| `image-compressor.html`, `text-suite.html` (ES/FR only) | 375-392 | The English versions are longer; the gap is a translation-completeness issue, not a content gap (see `phase5-localization-review.md`) |

"Short" is not "thin" when the page performs a task and explains its inputs. The four pages that were genuinely under-explained were the four changed in this phase.

## 6. Titles over 60 characters, left unchanged

| Page | Length | Reason |
|---|---|---|
| `blog-love-calculator.html` | 62 | Rewriting risks losing the phrase that matches the article H1; no CTR data to justify it |
| `blog-math-sprint.html` | 67 | Same |
| `blog-wordstorm.html` | 66 | Same |
| `fr/blog-word-scramble.html` | 63 | Same, and the French title is already the shortest accurate phrasing found |

Google rewrites titles it considers too long; changing them without impression data would be guesswork. Recorded in `phase5-owner-decisions.md`.

## 7. Consistency issues found and not fixed

1. **Decimal separators are mixed across ES/FR pages.** 7 Spanish and 7 French pages use comma decimals in prose (`2,9 %`, `1,2 millones`), while fee, SIP, loan and unit pages use dot decimals to match the calculators' `en-US` output. Phase 5 avoided adding a third variant: the new entropy table uses dots in all three languages. A site-wide convention needs an owner decision because it touches 14 pages and the calculators' output formatting.
2. **Percent spacing is inconsistent**: 61 occurrences with a space before `%`, 26 without, across ES/FR. Both are readable; unifying them would touch most pages for no search benefit.
3. **The word "AI" appears in two product names** (`AI Bio Generator`, and the H1 of the grammar checker) where the default path is rule-based. The bio page now discloses the mechanism; renaming is an owner decision.
4. **`fr/blog-grammar-guide.html` quotes English errors** ("Their / There / They're") inside French commentary. That is intentional teaching content, not untranslated copy.

## 8. Needs human proofreading

The Spanish and French additions were written by the same model that wrote this report. They were checked for structural parity by `scripts/validate-multilingual.js` and for register consistency by hand, but **they have not been reviewed by a native speaker** and this document does not claim that they were.

Priority order for a human read:

1. `es/premium.html`, `fr/premium.html` - commercial wording (delivery, refunds) carries the most risk if it reads awkwardly.
2. `es/grammar-checker.html`, `fr/grammar-checker.html` - technical descriptions of data flow.
3. `es/ai-bio-generator.html`, `fr/ai-bio-generator.html` - instructional tone ("divide el texto por comas").
4. `es/password-generator.html`, `fr/password-generator.html` - numeric table labels.
5. `es/blog-love-calculator.html` - two rewritten sentences.

Also worth a native check: the ES pages avoid the opening `¿` by owner decision, so several questions read as statements to a Spanish speaker. That is a known, accepted trade-off, not a translation error.

## 9. Not verified

- No browser rendering, responsive layout or accessibility check was performed (no `package.json`, no Playwright install, browser tooling unavailable in this session).
- No live-page check: nothing was deployed, so the changed pages exist only in the branch.
- No readability score was computed; the additions were written to the reading level of the surrounding copy.

## 10. Limitations of this review

- Word counts measure body text, so a page can gain words without gaining value; each addition is listed above so it can be judged on substance.
- Claim verification covered the four changed topics only; the other 156 pages keep their Phase 3/4 review status.
- The entropy arithmetic was verified with `node` against the alphabet in the script; it was not cross-checked against a third-party password-strength tool.
