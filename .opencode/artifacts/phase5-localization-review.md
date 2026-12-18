# Phase 5 - Localization review (Spanish and French)

**Status:** Implemented (2 localization batches, 8 files)
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803`
**Commits:** `530bc2f` (L1, ES register), `93f71b6` (L2, ES/FR image-compressor completeness), plus the ES/FR halves of `ead93c4`, `6631dff`, `3d17843`, `4734c78`, `2b82def`

## 1. Structural parity (measured)

| Check | Result |
|---|---|
| Pages per language | 56 / 56 / 56 (identical file names) |
| Canonical mismatches | 0 of 168 |
| Pages with the full hreflang set (`en`, `es`, `fr`, `x-default`) | 168 of 168 |
| Titles identical to the English title | 0 |
| Meta descriptions identical to the English description | 0 |
| ID / handler sequences differing from English | 0 (`scripts/validate-multilingual.js` passes) |
| Article schema fields (headline, author, dates, URL, inLanguage) | equal across triplets |

Structural parity is enforced by `scripts/validate-multilingual.js`, which compares the identifier, function and handler sequence of each EN/ES/FR triplet. Any Phase 5 addition therefore had to be made in all three languages, or in none. That is why the content batches touched 3 files at a time.

## 2. Untranslated content (measured)

A sentence-level scan looked for sentences with four or more English function words, no stop words from the target language, and an English-word ratio above 0.28:

| Language | English-looking sentences | Verdict |
|---|---|---|
| Spanish | 0 | Clean |
| French | 1 | Intentional quotation inside `fr/blog-grammar-guide.html`: "Their / There / They're : \"Their going to the store over there.\" Your You're : \"Your going to love this.\"" The French commentary around the quoted examples is translated |

No page in the Spanish or French trees has an English title, description, H1 or body paragraph.

## 3. Register consistency

### Spanish

The site addresses the reader with **tú** (informal singular) on all pages that were checked. Two exceptions were found and one was fixed:

| Location | Finding | Action |
|---|---|---|
| `es/blog.html` | "vuestros nombres" - peninsular plural possessive in a page that otherwise uses tú/tu | **Fixed** (`530bc2f`): "los nombres de dos personas" |
| `es/blog-love-calculator.html` | 4 occurrences of vuestro/vuestra ("vuestros nombres" x2, "vuestra puntuación", "vuestra afinidad") in a page that also uses "tu navegador" | **Fixed** (`530bc2f`): "los nombres de las dos personas", "la puntuación de compatibilidad", "la afinidad simbólica" |
| `es/blog-ai-prompts.html` | 1 occurrence of "usted" | **Not changed**: it is inside a quoted example application letter ("Me dirijo a usted para solicitar..."), used to show what a generic prompt produces |

Result: 0 vuestro/vuestra forms remain; the only "usted" is quoted sample text.

### French

All 56 French pages use **vous** (55 pages contain it; the 56th is a redirect-free page whose copy is short). No page uses "tu" or "toi". The register is uniformly formal, which is the correct default for a French utility site that has not established a familiar relationship.

## 4. Punctuation: the opening question mark is deliberately absent

The site does not use the opening `¿` on Spanish questions. This was an owner decision applied across 31 files before Phase 5, and Phase 5 did not reverse it.

Measured: **288 question sentences in the Spanish tree end in `?` without an opening `¿`.** They are not errors introduced in this phase; they are the accepted site convention.

New Spanish copy followed the convention, including new headings such as:

- "Se paga en este sitio web?" (`es/premium.html`)
- "Cómo se entregan los archivos?" (`es/premium.html`)
- "Puedo solicitar un reembolso?" (`es/premium.html`)
- "Por qué no aparece mi experiencia en la biografía?" (`es/ai-bio-generator.html`)
- "Por qué solo utiliza algunas de mis habilidades?" (`es/ai-bio-generator.html`)

**Consequence for readers:** to a Spanish speaker these read as statements with a question mark. Native review may recommend reversing the owner decision; that is not a decision an agent can take, so it is recorded in `phase5-owner-decisions.md` with the measured impact (288 sentences, 56 pages).

## 5. Numbers, dates and units

| Item | Measurement | Status |
|---|---|---|
| Decimal separators in ES/FR body copy | 44 comma / 58 dot (ES); 44 comma / 42 dot (FR) across 7 and 7 pages with commas | **Mixed convention, pre-existing.** Phase 5 added none: the new entropy table uses dots (`3.6 × 10^15`, `51.7 bits`) in all three languages, matching the fee, SIP, loan and unit pages and the calculators' `en-US` formatting |
| Percent sign spacing | 61 occurrences with a space (`2,9 %`), 26 without | Pre-existing. Not unified: no search or readability benefit, 20+ files affected |
| Currency | `$` on fee and freelance pages (Stripe/PayPal USD pricing), `€` on 0 pages | Consistent with the source data; no currency was invented |
| English month names in ES/FR | 2 matches, both false positives ("Mayúsculas", "Mayús") | No date is written in English in either language |
| French apostrophes | 1704 typographic `’` across 56 pages; 9 straight `'` on 3 pages | Pre-existing minor inconsistency; Phase 5 used typographic apostrophes in new French copy |

No date, price or measurement in the new copy was translated by changing its value. The entropy table contains the same numbers in all three languages; only the decimal separator convention was aligned.

## 6. Translation completeness

Word counts were compared per topic across languages. Spanish and French normally run 10-20% longer than English for the same content, so a difference is only interesting when a translation is **shorter**.

| Topic | EN | ES | FR | Finding | Action |
|---|---|---|---|---|---|
| `image-compressor` | 444 | 382 | 375 | Spanish and French stopped after the benefit cards; the English section "How to balance image dimensions, quality and file size" had no counterpart | **Fixed** (`93f71b6`): equivalent section added in both languages, verified against the script (JPG/PNG/WebP input, JPEG export, 10-100 quality slider, transparency limitation) |
| `community` | 490 | 423 | 440 | Both translations have the same four H2 sections as English; the difference is compressed wording in the FAQ answers | Accepted: no section is missing |
| all other topics | - | - | - | 41 further pages differ by 60+ words, all in the longer direction (translation expansion) | No action |

After the fix, the only shorter translation is `es/community.html`, with identical structure.

## 7. How new copy was localised

New sections were written directly in Spanish and French rather than translated sentence by sentence. Two examples show the difference:

| English | Literal version avoided | Written version |
|---|---|---|
| "The first item becomes your role and the next five items become skills." | "El primer artículo se convierte en tu papel..." | "El primer elemento se convierte en tu profesión y los cinco siguientes en habilidades." |
| "Send an enquiry. Use the email button on any item..." | "Envíe una consulta..." (formal, inconsistent) | "Envía una consulta. Usa el botón de email de cualquier artículo..." (matches the tú register) |

Deliberate exceptions, kept identical across languages:

- **`years` / `yrs` stay in English inside Spanish and French copy**, because the bio generator only recognises those exact tokens. The Spanish page says so explicitly: "El analizador solo reconoce las formas inglesas «years» y «yrs», no «años»." The French page says the same for "ans". Translating the token would have made the instructions false.
- **Product names, file names and URLs** (LinkedIn, Upwork, X, Instagram, MyToolX, Stripe, PayPal, JPEG, WebP) are unchanged.
- **Legal references** point to the localised Terms page (`/es/terms.html`, `/fr/terms.html`) with the localised link text.

## 8. What was not localised

- **The sponsored/affiliate link** to `refer.micro1.ai` is identical on 162 pages in all languages, with `rel="sponsored noopener"` and no reader-facing disclosure. Changing the anchor text, adding a disclosure or removing the link is an owner decision (see `phase5-owner-decisions.md`).
- **The privacy and terms text** was not rewritten. It was read to ensure the new premium and grammar-checker copy does not contradict it.
- **The giveaway page** content is campaign copy and was not touched.

## 9. Needs native proofreading

The Spanish and French copy added in this phase has not been reviewed by a native speaker, and this report does not claim otherwise. `scripts/validate-multilingual.js` proves structural parity, not naturalness.

Priority files:

1. `es/premium.html`, `fr/premium.html`
2. `es/grammar-checker.html`, `fr/grammar-checker.html`
3. `es/image-compressor.html`, `fr/image-compressor.html`
4. `es/ai-bio-generator.html`, `fr/ai-bio-generator.html`
5. `es/password-generator.html`, `fr/password-generator.html`
6. `es/blog.html`, `es/blog-love-calculator.html`

## 10. Limitations

- Sentence-level scanning finds untranslated prose, not awkward prose.
- No locale-specific browser rendering was checked; text expansion may affect line breaks in the new sections (Spanish is longer than English, French longer still).
- No screen-reader or language-attribute check was performed beyond confirming the `<html lang>` value is unchanged on every edited page.
- Readability was not scored; the additions mirror the reading level of the surrounding sections.

## 11. Owner decisions arising from this review

1. Whether to keep the site-wide no-`¿` convention (288 sentences) or restore opening marks in a dedicated, reviewable batch.
2. Whether to unify decimal separators (comma vs dot) across 14 ES/FR pages and the calculator output formatting.
3. Whether to unify percent spacing across 20+ pages.
4. Whether to commission native review of the 12 pages changed in this phase.
