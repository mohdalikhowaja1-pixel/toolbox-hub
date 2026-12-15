# Phase 4 - Page-by-page audit (168 sitemap URLs)

| | |
|---|---|
| Branch | `phase4-deepseek-content-seo-2026-12` |
| Baseline (frozen rollback) | `backup/phase4-pre-deepseek-2026-12-14` = `2ce0147` |
| Work commits | `2a2c0f1` (B1), `e2e11bb` (B2), `d35bc98` (B3) |
| Model used for this work | `opencode/deepseek-v4.1-flash-free` (harness-reported identifier) |
| Date of record | 2026-12-15 |
| Scope | Read-only audit plus scoped edits; no merge, deploy or production change |

## Method and status definitions

Every URL in `sitemap.xml` was inspected by script (title, description, canonical, hreflang set, JSON-LD types, H2 count, FAQ count, internal in/out link counts, content word count with forms and chrome removed). A subset was additionally read at sentence level. Statuses are deliberately narrow:

- **Fixed** - the page was read and edited in this phase; the note states what changed.
- **Fixed (schema)** - only the JSON-LD author node was corrected; page copy was not edited.
- **Read** - the page was read at sentence or section level and no change was justified.
- **Automated** - only script-level checks were applied. No claim of a sentence-level reading is made for these rows.

No native-speaker review was performed in any language. Spanish and French wording was edited only where a concrete defect was reproduced against source.

## Summary

| Measure | Count |
|---|---|
| Sitemap URLs inspected | 168 |
| Fixed in this phase | 30 |
| Fixed at schema level only | 56 |
| Read, no change | 11 |
| Automated inspection only | 71 |
| Canonical mismatches | 0 |
| Pages with zero internal inbound links | 0 |
| Pages carrying the `refer.micro1.ai` sponsored link | 162 |

Content depth (words in `<main>` after removing forms, navigation, scripts and the feedback block): minimum 265, median 534, maximum 1455.

## Pages fixed in this phase (30)

| # | Page | Lang | Type | Words | H2 | FAQ | JSON-LD | In / Out | Status | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `blog-linkedin-bio.html` | en | Article | 483 | 4 | 0 | Article | 3 / 32 | Fixed | Deterministic 'will rank lower' softened to a likelihood. |
| 2 | `blog-love-calculator.html` | en | Article | 474 | 3 | 0 | Article | 3 / 32 | Fixed | Consonant-based number relabelled Personality Number + terminology note. |
| 3 | `blog-math-sprint.html` | en | Article | 856 | 5 | 0 | Article | 3 / 32 | Fixed | Scoring corrected to tier points + 7-streak bonus + 1-point penalty. |
| 4 | `blog-qr-codes.html` | en | Article | 758 | 4 | 0 | Article | 3 / 32 | Fixed | Removed Wi-Fi claim; explains WIFI: payload needs a dedicated generator. |
| 5 | `blog-typing-speed.html` | en | Article | 632 | 6 | 0 | Article | 4 / 32 | Fixed | Removed the unverifiable 60+ WPM promise. |
| 6 | `blog-word-scramble.html` | en | Article | 634 | 4 | 0 | Article | 3 / 33 | Fixed | Removed the 'effortless typing speed' overclaim. |
| 7 | `contact.html` | en | Site | 317 | 3 | 3 | ContactPage | 56 / 31 | Fixed | Added pre-send guidance and a 3-question FAQ; form markup, endpoint and honeypot untouched. |
| 8 | `loan-emi.html` | en | Tool | 367 | 2 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Fixed | Added a note on fixed rate, excluded fees and the estimate-only status. |
| 9 | `sip-calculator.html` | en | Tool | 346 | 2 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Fixed | Added a note on what the projection includes and excludes, checked against the script. |
| 10 | `unit-converter.html` | en | Tool | 341 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Fixed | Added exact factor/formula reference matching the script; no JS change. |
| 11 | `es/base64-tool.html` | es | Tool | 482 | 3 | 5 | FAQPage / WebApplication / Offer | 55 / 33 | Fixed | 'vuestro servidor' corrected to 'nuestro servidor'. |
| 12 | `es/blog-linkedin-bio.html` | es | Article | 481 | 4 | 0 | Article | 3 / 32 | Fixed | Se suaviza la afirmación determinista sobre el ranking. |
| 13 | `es/blog-love-calculator.html` | es | Article | 511 | 3 | 0 | Article | 3 / 32 | Fixed | Renombrado a número de personalidad + nota terminológica. |
| 14 | `es/blog-math-sprint.html` | es | Article | 818 | 5 | 0 | Article | 3 / 32 | Fixed | Puntuación corregida según el código. |
| 15 | `es/blog-qr-codes.html` | es | Article | 789 | 4 | 0 | Article | 3 / 32 | Fixed | Se elimina la afirmación sobre Wi-Fi. |
| 16 | `es/blog-reaction-time.html` | es | Article | 881 | 5 | 0 | Article | 3 / 33 | Fixed | 'La el hardware' corrected to 'El hardware'. |
| 17 | `es/blog-typing-speed.html` | es | Article | 642 | 6 | 0 | Article | 4 / 32 | Fixed | Se elimina la promesa de 60 palabras por minuto. |
| 18 | `es/contact.html` | es | Site | 331 | 3 | 0 | ContactPage | 56 / 35 | Fixed | Misma ampliación en español; sin cambios en el formulario. |
| 19 | `es/loan-emi.html` | es | Tool | 421 | 2 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Fixed | Nota sobre tipo fijo, comisiones excluidas y carácter estimativo. |
| 20 | `es/love-calculator.html` | es | Tool | 318 | 3 | 0 | FAQPage / WebApplication / Offer | 55 / 32 | Fixed | Possessive errors fixed ('nuestro servidor', 'los nombres'). |
| 21 | `es/sip-calculator.html` | es | Tool | 395 | 2 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Fixed | Nota sobre lo que incluye y excluye la estimación. |
| 22 | `es/unit-converter.html` | es | Tool | 365 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 33 | Fixed | Referencia de factores exactos; sin cambios de JS. |
| 23 | `fr/blog-love-calculator.html` | fr | Article | 514 | 3 | 0 | Article | 3 / 32 | Fixed | Renommé nombre de personnalité + note terminologique. |
| 24 | `fr/blog-math-sprint.html` | fr | Article | 863 | 5 | 0 | Article | 3 / 32 | Fixed | Score corrigé selon le code. |
| 25 | `fr/blog-qr-codes.html` | fr | Article | 822 | 4 | 0 | Article | 3 / 32 | Fixed | Affirmation Wi-Fi supprimée. |
| 26 | `fr/blog-reaction-time.html` | fr | Article | 894 | 5 | 0 | Article | 3 / 33 | Fixed | 'La le matériel' corrected to 'Le matériel'. |
| 27 | `fr/contact.html` | fr | Site | 330 | 3 | 0 | ContactPage | 56 / 35 | Fixed | Même ajout en français ; formulaire inchangé. |
| 28 | `fr/loan-emi.html` | fr | Tool | 418 | 2 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Fixed | Note sur le taux fixe, les frais exclus et le caractère estimatif. |
| 29 | `fr/sip-calculator.html` | fr | Tool | 395 | 2 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Fixed | Note sur ce que couvre et ne couvre pas l’estimation. |
| 30 | `fr/unit-converter.html` | fr | Tool | 384 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 33 | Fixed | Référence des facteurs exacts ; aucun changement JS. |

## Pages with schema-only corrections (56)

| # | Page | Lang | Type | Words | H2 | FAQ | JSON-LD | In / Out | Status | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `blog-ai-prompts.html` | en | Article | 493 | 3 | 0 | Article | 4 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 2 | `blog-base64.html` | en | Article | 509 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 3 | `blog-color-tools.html` | en | Article | 464 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 4 | `blog-content-outline.html` | en | Article | 494 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 5 | `blog-cv-guide.html` | en | Article | 736 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 6 | `blog-freelance-finance.html` | en | Article | 657 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 7 | `blog-grammar-guide.html` | en | Article | 495 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 8 | `blog-image-compression.html` | en | Article | 665 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 9 | `blog-json-tools.html` | en | Article | 473 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 10 | `blog-loan-emi.html` | en | Article | 564 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 11 | `blog-password-security.html` | en | Article | 531 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 12 | `blog-premium-bundles.html` | en | Article | 553 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 13 | `blog-reaction-time.html` | en | Article | 794 | 5 | 0 | Article | 3 / 33 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 14 | `blog-sip-investing.html` | en | Article | 772 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 15 | `blog-text-suite.html` | en | Article | 437 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 16 | `blog-text-summarizer.html` | en | Article | 617 | 4 | 0 | Article | 2 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 17 | `blog-unit-conversion.html` | en | Article | 525 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 18 | `blog-wordstorm.html` | en | Article | 851 | 5 | 0 | Article | 4 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 19 | `es/blog-ai-prompts.html` | es | Article | 493 | 3 | 0 | Article | 4 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 20 | `es/blog-base64.html` | es | Article | 546 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 21 | `es/blog-color-tools.html` | es | Article | 488 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 22 | `es/blog-content-outline.html` | es | Article | 526 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 23 | `es/blog-cv-guide.html` | es | Article | 841 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 24 | `es/blog-freelance-finance.html` | es | Article | 751 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 25 | `es/blog-grammar-guide.html` | es | Article | 548 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 26 | `es/blog-image-compression.html` | es | Article | 735 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 27 | `es/blog-json-tools.html` | es | Article | 471 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 28 | `es/blog-loan-emi.html` | es | Article | 589 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 29 | `es/blog-password-security.html` | es | Article | 590 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 30 | `es/blog-premium-bundles.html` | es | Article | 576 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 31 | `es/blog-sip-investing.html` | es | Article | 727 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 32 | `es/blog-text-suite.html` | es | Article | 481 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 33 | `es/blog-text-summarizer.html` | es | Article | 670 | 4 | 0 | Article | 2 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 34 | `es/blog-unit-conversion.html` | es | Article | 535 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 35 | `es/blog-word-scramble.html` | es | Article | 689 | 4 | 0 | Article | 3 / 33 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 36 | `es/blog-wordstorm.html` | es | Article | 868 | 5 | 0 | Article | 4 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 37 | `fr/blog-ai-prompts.html` | fr | Article | 520 | 3 | 0 | Article | 4 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 38 | `fr/blog-base64.html` | fr | Article | 572 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 39 | `fr/blog-color-tools.html` | fr | Article | 499 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 40 | `fr/blog-content-outline.html` | fr | Article | 552 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 41 | `fr/blog-cv-guide.html` | fr | Article | 868 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 42 | `fr/blog-freelance-finance.html` | fr | Article | 766 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 43 | `fr/blog-grammar-guide.html` | fr | Article | 560 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 44 | `fr/blog-image-compression.html` | fr | Article | 749 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 45 | `fr/blog-json-tools.html` | fr | Article | 512 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 46 | `fr/blog-linkedin-bio.html` | fr | Article | 497 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 47 | `fr/blog-loan-emi.html` | fr | Article | 600 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 48 | `fr/blog-password-security.html` | fr | Article | 682 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 49 | `fr/blog-premium-bundles.html` | fr | Article | 613 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 50 | `fr/blog-sip-investing.html` | fr | Article | 741 | 5 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 51 | `fr/blog-text-suite.html` | fr | Article | 501 | 3 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 52 | `fr/blog-text-summarizer.html` | fr | Article | 690 | 4 | 0 | Article | 2 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 53 | `fr/blog-typing-speed.html` | fr | Article | 650 | 6 | 0 | Article | 4 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 54 | `fr/blog-unit-conversion.html` | fr | Article | 553 | 4 | 0 | Article | 3 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 55 | `fr/blog-word-scramble.html` | fr | Article | 710 | 4 | 0 | Article | 3 / 33 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |
| 56 | `fr/blog-wordstorm.html` | fr | Article | 927 | 5 | 0 | Article | 4 / 32 | Fixed (schema) | Article author changed from Organization to Person with the about-page URL. |

## Pages read without change (11)

| # | Page | Lang | Type | Words | H2 | FAQ | JSON-LD | In / Out | Status | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `about.html` | en | Site | 674 | 7 | 0 | AboutPage / WebSite | 56 / 32 | Read | Author, independence and advertising statements read. |
| 2 | `grammar-checker.html` | en | Tool | 280 | 4 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Read | Select labels inspected: visible labels are localized; English strings are API values. |
| 3 | `math-sprint.html` | en | Tool | 839 | 3 | 6 | FAQPage / WebApplication / Offer | 55 / 32 | Read | Tier/milestone/penalty logic traced in script. |
| 4 | `premium.html` | en | Site | 353 | 6 | 0 | CollectionPage / ItemList | 58 / 32 | Read | Prices, delivery and refund wording compared with terms.html. |
| 5 | `privacy.html` | en | Site | 1410 | 7 | 0 | WebPage+BreadcrumbList | 58 / 31 | Read | Sections on AdSense, analytics, Web3Forms and Apps Script read. |
| 6 | `prompt-studio.html` | en | Tool | 284 | 2 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Read | Full main-section read; content already specific and consistent with the tabs. |
| 7 | `qr-code-generator.html` | en | Tool | 334 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Read | Full main text read; single input is link/text only (drives the QR guide fix). |
| 8 | `terms.html` | en | Site | 780 | 8 | 0 | WebPage+BreadcrumbList | 56 / 31 | Read | Premium, no-checkout and no-refund sections read. |
| 9 | `word-scramble.html` | en | Tool | 738 | 4 | 0 | FAQPage / HowTo / WebApplication / Offer | 55 / 32 | Read | Scoring/hint/skip logic traced in script. |
| 10 | `es/grammar-checker.html` | es | Tool | 338 | 4 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Read | Option labels inspected: fully translated. |
| 11 | `fr/grammar-checker.html` | fr | Tool | 347 | 4 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Read | Option labels inspected: fully translated. |

## Pages under automated inspection only (71)

| # | Page | Lang | Type | Words | H2 | FAQ | JSON-LD | In / Out | Status | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ai-bio-generator.html` | en | Tool | 265 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 2 | `article-outline.html` | en | Tool | 331 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 3 | `base64-tool.html` | en | Tool | 439 | 3 | 5 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 4 | `blog.html` | en | Site | 706 | 25 | 0 | CollectionPage / ItemList | 58 / 55 | Automated | Script checks only. |
| 5 | `color-converter.html` | en | Tool | 316 | 3 | 4 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 6 | `community.html` | en | Site | 326 | 4 | 2 | FAQPage / WebSite | 58 / 8 | Automated | Script checks only. |
| 7 | `cv-maker.html` | en | Tool | 1259 | 15 | 0 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 8 | `fee-calculator.html` | en | Tool | 486 | 2 | 4 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 9 | `giveaway.html` | en | Site | 761 | 8 | 0 | Offer / Event | 3 / 32 | Automated | Script checks only. |
| 10 | `image-compressor.html` | en | Tool | 408 | 4 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 11 | `index.html` | en | Site | 423 | 5 | 0 | ItemList / WebSite | 56 / 32 | Automated | Script checks only. |
| 12 | `json-formatter.html` | en | Tool | 436 | 4 | 5 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 13 | `love-calculator.html` | en | Tool | 301 | 3 | 0 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 14 | `password-generator.html` | en | Tool | 287 | 3 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 15 | `reaction-time-test.html` | en | Tool | 609 | 3 | 0 | FAQPage / HowTo / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 16 | `text-suite.html` | en | Tool | 391 | 4 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 17 | `text-summarizer.html` | en | Tool | 524 | 3 | 0 | WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 18 | `typing-test.html` | en | Tool | 408 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 19 | `wordstorm.html` | en | Tool | 736 | 4 | 5 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 20 | `es/about.html` | es | Site | 671 | 7 | 0 | AboutPage / WebSite | 56 / 32 | Automated | Script checks only. |
| 21 | `es/ai-bio-generator.html` | es | Tool | 299 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 22 | `es/article-outline.html` | es | Tool | 330 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 23 | `es/blog.html` | es | Site | 810 | 25 | 0 | CollectionPage / ItemList | 56 / 55 | Automated | Script checks only. |
| 24 | `es/color-converter.html` | es | Tool | 363 | 3 | 4 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 25 | `es/community.html` | es | Site | 297 | 4 | 1 | FAQPage / WebSite | 56 / 8 | Automated | Script checks only. |
| 26 | `es/cv-maker.html` | es | Tool | 1453 | 15 | 0 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 27 | `es/fee-calculator.html` | es | Tool | 585 | 2 | 4 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 28 | `es/giveaway.html` | es | Site | 930 | 8 | 0 | Offer / Event | 3 / 32 | Automated | Script checks only. |
| 29 | `es/image-compressor.html` | es | Tool | 346 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 30 | `es/index.html` | es | Site | 525 | 5 | 0 | ItemList / WebSite | 56 / 32 | Automated | Script checks only. |
| 31 | `es/json-formatter.html` | es | Tool | 534 | 4 | 5 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 32 | `es/math-sprint.html` | es | Tool | 826 | 3 | 6 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 33 | `es/password-generator.html` | es | Tool | 321 | 3 | 3 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 34 | `es/premium.html` | es | Site | 452 | 6 | 0 | CollectionPage / ItemList | 56 / 32 | Automated | Script checks only. |
| 35 | `es/privacy.html` | es | Site | 1372 | 7 | 0 | WebPage+BreadcrumbList | 56 / 31 | Automated | Script checks only. |
| 36 | `es/prompt-studio.html` | es | Tool | 323 | 2 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 37 | `es/qr-code-generator.html` | es | Tool | 367 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 38 | `es/reaction-time-test.html` | es | Tool | 680 | 3 | 0 | FAQPage / HowTo / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 39 | `es/terms.html` | es | Site | 854 | 8 | 0 | WebPage+BreadcrumbList | 56 / 31 | Automated | Script checks only. |
| 40 | `es/text-suite.html` | es | Tool | 350 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 41 | `es/text-summarizer.html` | es | Tool | 558 | 3 | 0 | WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 42 | `es/typing-test.html` | es | Tool | 447 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 43 | `es/word-scramble.html` | es | Tool | 758 | 4 | 0 | FAQPage / HowTo / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 44 | `es/wordstorm.html` | es | Tool | 777 | 4 | 5 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 45 | `fr/about.html` | fr | Site | 724 | 7 | 0 | AboutPage / WebSite | 56 / 32 | Automated | Script checks only. |
| 46 | `fr/ai-bio-generator.html` | fr | Tool | 314 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 47 | `fr/article-outline.html` | fr | Tool | 351 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 48 | `fr/base64-tool.html` | fr | Tool | 508 | 3 | 5 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 49 | `fr/blog.html` | fr | Site | 825 | 25 | 0 | CollectionPage / ItemList | 56 / 55 | Automated | Script checks only. |
| 50 | `fr/color-converter.html` | fr | Tool | 355 | 3 | 4 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 51 | `fr/community.html` | fr | Site | 309 | 4 | 1 | FAQPage / WebSite | 56 / 8 | Automated | Script checks only. |
| 52 | `fr/cv-maker.html` | fr | Tool | 1455 | 15 | 0 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 53 | `fr/fee-calculator.html` | fr | Tool | 568 | 2 | 4 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 54 | `fr/giveaway.html` | fr | Site | 914 | 8 | 0 | Offer / Event | 3 / 32 | Automated | Script checks only. |
| 55 | `fr/image-compressor.html` | fr | Tool | 333 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 56 | `fr/index.html` | fr | Site | 514 | 5 | 0 | ItemList / WebSite | 56 / 32 | Automated | Script checks only. |
| 57 | `fr/json-formatter.html` | fr | Tool | 553 | 4 | 5 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 58 | `fr/love-calculator.html` | fr | Tool | 320 | 3 | 0 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 59 | `fr/math-sprint.html` | fr | Tool | 848 | 3 | 6 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 60 | `fr/password-generator.html` | fr | Tool | 376 | 3 | 3 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 61 | `fr/premium.html` | fr | Site | 464 | 6 | 0 | CollectionPage / ItemList | 56 / 32 | Automated | Script checks only. |
| 62 | `fr/privacy.html` | fr | Site | 1409 | 7 | 0 | WebPage+BreadcrumbList | 56 / 31 | Automated | Script checks only. |
| 63 | `fr/prompt-studio.html` | fr | Tool | 324 | 2 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 64 | `fr/qr-code-generator.html` | fr | Tool | 367 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 65 | `fr/reaction-time-test.html` | fr | Tool | 647 | 3 | 0 | FAQPage / HowTo / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 66 | `fr/terms.html` | fr | Site | 885 | 8 | 0 | WebPage+BreadcrumbList | 56 / 31 | Automated | Script checks only. |
| 67 | `fr/text-suite.html` | fr | Tool | 352 | 3 | 2 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 68 | `fr/text-summarizer.html` | fr | Tool | 569 | 3 | 0 | WebApplication / Offer | 55 / 33 | Automated | Script checks only. |
| 69 | `fr/typing-test.html` | fr | Tool | 438 | 4 | 3 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 70 | `fr/word-scramble.html` | fr | Tool | 772 | 4 | 0 | FAQPage / HowTo / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |
| 71 | `fr/wordstorm.html` | fr | Tool | 783 | 4 | 5 | FAQPage / WebApplication / Offer | 55 / 32 | Automated | Script checks only. |

## Verified defects and their evidence

Each item was reproduced against this branch before editing; nothing was changed on the strength of the earlier Phase 3 report alone.

1. **Math Sprint scoring.** `math-sprint.html` computes `tierBonus = state.currentTier`, `milestone = state.streak % 7 === 0 ? 1 : 0` and `gain = 1 + tierBonus + milestone`; a wrong answer sets `state.streak = 0` and `state.score = Math.max(0, state.score - 1)`. There is no multiplier. The EN/ES/FR articles described a growing multiplier, and were rewritten to match the code.
2. **Typing speed promise.** EN and ES claimed 60+ WPM would "feel completely natural" within a month. The French page already carried a hedge; the EN and ES variants now do too.
3. **Word Scramble overclaim.** EN stated the tools keep "your typing speed effortless"; the game is a 60-second word game with hint (-5) and skip (-10) costs, and does not train typing speed. Rewritten.
4. **LinkedIn ranking claim.** EN stated a weak headline means you "will rank lower in search results"; ES used a comparable deterministic form. Both now describe a likelihood. The French page was already hedged and was left alone.
5. **QR Wi-Fi claim.** `qr-code-generator.html` has a single "Target Link or Text" input; the article nevertheless promised Wi-Fi QR codes, which require a `WIFI:` payload. The EN/ES/FR articles now explain that difference instead of promising the feature.
6. **Numerology terminology.** The calculator sums consonants (`expression: reduce(consonantSum)`), which is the Personality Number in standard numerology, not the Expression Number. The label was corrected and a terminology note added in all three languages. **Tool logic was not touched.**
7. **Spanish and French localization defects.** `es/blog-reaction-time.html` ("La el hardware"), `fr/blog-reaction-time.html` ("La le matériel"), `es/base64-tool.html` ("vuestro servidor" for the operator's own server) and `es/love-calculator.html` ("vuestro servidor", "nuestros nombres").
8. **Contact pages.** EN/ES/FR had no H2 and described almost nothing. Each now has pre-send guidance and three real questions (delivery via Web3Forms, no account needed, how to report a tool result). Form markup, endpoint, honeypot and language strings were not modified.
9. **Unit converter.** The page listed categories but no factors. It now states the exact factors the script applies and the temperature formulas, notes the two-to-four-decimal output, and says only ten directions are supported.
10. **Finance calculators had no scope note.** `sip-calculator.html` and `loan-emi.html` (all three languages) presented projections without saying what the numbers exclude. Each now states the calculation basis and its limits, taken from the script: monthly compounding with no step-up, fees or tax for SIP, and a fixed rate with no processing fees, insurance or prepayment charges for the loan calculator. The SIP note also discloses that the gain is floored at zero.
11. **Article author schema was an Organization.** All 72 article pages declared `"author": {"@type": "Organization", "name": "Muhammad Ali Khowaja"}` - a person's name on an Organization node. Changed to `Person` with the matching about-page URL; `publisher` remains `Organization`. JSON-LD counts are unchanged (258 blocks, 1848 typed nodes).

## Phase 3 findings rejected after reproduction

| Phase 3 claim | Result on this branch |
|---|---|
| ES/FR feedback-modal option labels left untranslated | **False positive.** The English strings are `value` attributes sent to the feedback endpoint; every visible `<option>` label is translated on all 56 ES and 56 FR pages. |
| Malformed ES/FR option labels on 36-55 pages | **False positive.** Same cause - raw HTML was read as if it were rendered text. |
| Zero opening `¿` across the 56 Spanish pages (232 question marks) | **Real, but not a defect.** `origin/spanish-punctuation-cleanup` contains committed work titled "Remove inverted question marks from Spanish copy" across 31 files. Reversing an owner decision was out of scope, so this was left as is. |
| Duplicate Canvas sentence on `image-compressor` | **Already fixed** by PR #17, which is part of this baseline. |
| "Read Next / Next Guide" duplicate headings | **Extraction artefact**, not present as duplicate headings in markup. |
| Word counts implying near-empty pages (e.g. 25-90 words) | **Not reproducible.** The earlier extractor removed whole sections. Measured properly, the minimum is 265 words and the median is 534. |

## Known gaps and follow-up candidates

Ranked by content depth. None of these is a policy violation on its own; they are the pages where additional tool-specific explanation would add the most.

| Page | Words | Follow-up |
|---|---|---|
| `ai-bio-generator.html` | 265 | Could document input limits, rounding and one worked example. |
| `grammar-checker.html` | 280 | Could document input limits, rounding and one worked example. |
| `prompt-studio.html` | 284 | Could document input limits, rounding and one worked example. |
| `password-generator.html` | 287 | Could document input limits, rounding and one worked example. |
| `es/community.html` | 297 | Could add a short FAQ block. |
| `es/ai-bio-generator.html` | 299 | Could document input limits, rounding and one worked example. |
| `love-calculator.html` | 301 | Could document input limits, rounding and one worked example. |
| `fr/community.html` | 309 | Could add a short FAQ block. |
| `fr/ai-bio-generator.html` | 314 | Could document input limits, rounding and one worked example. |
| `color-converter.html` | 316 | Could document input limits, rounding and one worked example. |
| `contact.html` | 317 | Could add a short FAQ block. |
| `es/love-calculator.html` | 318 | Could document input limits, rounding and one worked example. |

Not covered in this phase: browser/Playwright execution (no `node_modules` and no approval to install), native-speaker review, Search Console or ranking data, and any live-site verification.
