# Phase 5 - Search intent and cannibalization review

**Status:** Implemented (analysis complete, no new pages created)
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803`
**Evidence source:** `.opencode/tmp/p5/keywords.json` (generated from the pages themselves), `sitemap.xml`, and the page HTML.

## 1. Method

Cannibalization is not measurable without query data. What *can* be measured is the structural risk: two pages that describe the same thing, use the same vocabulary in their headings, and could plausibly be returned for the same query.

For every tool page that has a paired article, the tool page's title, H1 and H2 text was compared with the article's title, H1 and H2 text:

- terms = lowercased words longer than two characters, excluding a fixed stop-word list (function words plus generic site words such as "free", "online", "tool", "guide");
- similarity = Jaccard index, `shared terms / all terms`;
- a higher number means the two pages compete for the same vocabulary.

Two signals matter together: a high similarity **and** the same searcher goal. A high similarity with different goals is not cannibalization; it is a hub-and-spoke pair.

## 2. Intent distribution across the 168 pages

| Intent | Pages | What it means for this site |
|---|---|---|
| Transactional (use the tool) | 75 | 25 tool pages × 3 languages. The searcher wants to complete a task now. |
| Informational (guide) | 72 | 24 articles × 3 languages. The searcher wants to understand something before acting. |
| Commercial (enquiry) | 3 | The premium page in three languages. There is no checkout; the path is email enquiry. |
| Navigational / hub | 6 | Home and blog hub in three languages. |
| Navigational (site) | 12 | About, contact, privacy, terms in three languages. |

The split is healthy: 75 task pages and 72 explainer pages, with only the premium page asking for a commercial decision, and that page now explains its email-only ordering path (Phase 5 batch C2).

## 3. Tool/article pairs and measured vocabulary overlap

`EN` pairs only; the Spanish and French pages mirror the same structure with translated headings.

| Tool page | Paired article | Jaccard | Shared content terms |
|---|---|---|---|
| `love-calculator.html` | `blog-love-calculator.html` | 0.235 | calculator, compatibility, love, numerology |
| `math-sprint.html` | `blog-math-sprint.html` | 0.214 | game, math, mental, play, practice, sprint |
| `prompt-studio.html` | `blog-ai-prompts.html` | 0.214 | chatgpt, generator, prompt |
| `unit-converter.html` | `blog-unit-conversion.html` | 0.208 | conversion, conversions, converter, instant, unit |
| `reaction-time-test.html` | `blog-reaction-time.html` | 0.208 | properly, reaction, take, test, time |
| `image-compressor.html` | `blog-image-compression.html` | 0.207 | compress, compressor, file, image, images, size |
| `article-outline.html` | `blog-content-outline.html` | 0.188 | article, generator, outline |
| `qr-code-generator.html` | `blog-qr-codes.html` | 0.182 | browser, chrome, generator, static |
| `text-summarizer.html` | `blog-text-summarizer.html` | 0.182 | algorithm, local, long, nlp, text, works |
| `loan-emi.html` | `blog-loan-emi.html` | 0.182 | calculator, emi, interest, loan |
| `word-scramble.html` | `blog-word-scramble.html` | 0.154 | games, play, scramble, word |
| `wordstorm.html` | `blog-wordstorm.html` | 0.143 | play, typing, wordstorm, worlds |
| `color-converter.html` | `blog-color-tools.html` | 0.136 | color, converter, web |
| `sip-calculator.html` | `blog-sip-investing.html` | 0.136 | calculator, sip, wealth |
| `cv-maker.html` | `blog-cv-guide.html` | 0.133 | ats, browser, build, builder, resume |
| `premium.html` | `blog-premium-bundles.html` | 0.132 | bundles, excel, resume, ultimate, works |
| `base64-tool.html` | `blog-base64.html` | 0.133 | base64, encoding |
| `password-generator.html` | `blog-password-security.html` | 0.125 | password, passwords, secure |
| `ai-bio-generator.html` | `blog-linkedin-bio.html` | 0.121 | bio, generator, social, template |
| `json-formatter.html` | `blog-json-tools.html` | 0.083 | formatter, json |
| `grammar-checker.html` | `blog-grammar-guide.html` | 0.063 | checker, grammar |
| `typing-test.html` | `blog-typing-speed.html` | 0.061 | speed, typing |
| `text-suite.html` | `blog-text-suite.html` | 0.043 | word |

Highest overlap is 0.235 (love calculator). Nothing reaches the range where two pages are near-duplicates (which would typically be 0.5 or above for heading vocabulary). The overlap that exists is topical, which is expected and desirable: the article should be about the tool's subject.

## 4. Verdicts

**No tool/article pair needs consolidation.** In every pair the two pages answer different questions:

- The tool page's H1 is a statement of capability ("Free Love Compatibility Calculator by Names"), and its body is instructions, limits and related tools.
- The article's H1 is a question or a claim ("Love Calculator: Fun or Meaningful?" style guidance), and its body is explanation, caveats and context.

Consolidating them would remove either the tool's focus or the article's depth. The assignment's instruction not to delete or merge pages applies here as well: nothing is removed.

**Three pairs deserve anchor discipline rather than new content.**

1. **love-calculator / blog-love-calculator (0.235).** Both use "compatibility", "numerology" and "calculator". The article already frames the tool as entertainment; keep the article's outbound anchor to the tool descriptive once ("calculadora de compatibilidad amorosa" / "love compatibility calculator") rather than repeating the head term in several anchors on the same page.
2. **prompt-studio / blog-ai-prompts (0.214).** The tool generates prompts; the article explains prompting. The word "generator" appears in both. No change needed now that the tool page documents its own builder behaviour.
3. **unit-converter / blog-unit-conversion (0.208).** The article carries verified conversion factors, the tool performs conversions. This is the correct split and should stay.

**Within the tool cluster, three pages could look similar to a crawler but are genuinely different tasks:** `text-suite` (count and transform), `text-summarizer` (condense) and `wordstorm` (typing game). Their H1s and instructions are distinct; the shared word is "text" or "word", which is unavoidable.

**Money calculators are three different products:** `sip-calculator` (investment growth), `loan-emi` (repayment schedule), `fee-calculator` (payment processing fees). No pair shares an H1 phrase.

## 5. Cross-language duplication

The 56 topics exist three times with identical file names and structure. That is not duplication: each version declares its own canonical URL, and every page carries the same four hreflang values (`en`, `es`, `fr`, `x-default`). The multilingual audit confirms 0 canonical mismatches across 168 pages.

The real risk in a translated site is *untranslated* content, not translation. Phase 5 measured it: 0 English-looking sentences in the Spanish tree; 1 in the French tree, which is an intentional quotation of English grammar mistakes in `fr/blog-grammar-guide.html` ("Their / There / They're"). See `phase5-localization-review.md`.

## 6. Intent mismatches found and what was done

| Page | Mismatch | Action |
|---|---|---|
| `premium.html` and translations | Commercial intent, but the page had no explanation of how to buy, no delivery statement and no refund statement, so a visitor arriving with buying intent could not complete the step | **Fixed in batch C2**: ordering steps, digital delivery and the existing no-refund position, all linked to the Terms |
| `ai-bio-generator.html` and translations | Transactional intent, but the page did not explain what the generator does with the input, so users could not tell why output looked generic | **Fixed in batch C1**: parsing rules, per-platform output and limits |
| `password-generator.html` and translations | Transactional intent, plus a security claim ("prevent automated cracking") that overstated what length and character sets achieve | **Fixed in batch C3**: entropy table, guarantees, limits; claim softened in copy and schema |
| `grammar-checker.html` and translations | Transactional intent with privacy-sensitive processing, but no explanation of what is sent where | **Fixed in batch C4**: data flow, word cap, fix-list behaviour, language selection |
| `te`-style thin tool pages (`contact.html`, `color-converter.html`, `prompt-studio.html`) | Short pages, but the tool or the form does the work; length is not the problem | Reviewed, not padded (see `phase5-content-quality-review.md`) |

## 7. Residual risk

- **No query data means no proof.** A pair can look separated by vocabulary and still compete for one query. Only Search Console "queries" data can confirm or refute this.
- **Brand + tool queries** (for example "mytoolx password generator") are not modelled here; they are navigational by definition.
- **The blog hub and home page** both link to the same 24 articles with different anchor text; that is a hub pattern, not cannibalization, but it does mean the home page competes with `blog.html` for generic "free online tools" phrasing. Left unchanged: removing either page would be a structural change requiring owner approval.

## 8. Recommendations for Phase 6 (not implemented)

1. Export Search Console queries for 28 days and join them to the page map in `phase5-keyword-research-168-pages.md`.
2. For any query where two URLs alternate, keep the tool page and demote the article's heading to a supporting phrase; do not delete the article.
3. Measure whether `blog.html` or `index.html` wins generic tool queries; if the hub wins, consider re-phrasing the home H1 rather than removing a page.

## 9. Limitations

- Similarity is computed on headings, not on body copy; body-level overlap is higher for every pair and was not measured.
- Stop-word lists are English-only, so the ES/FR pairs are assessed structurally (mirror pages) rather than by their own vocabulary.
- No ranking, impression or click data was available at any point in this review.
