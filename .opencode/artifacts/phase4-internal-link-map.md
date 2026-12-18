# Phase 4 - Internal link map

## Verification first

The link graph was rebuilt from the 168 sitemap pages on this branch and cross-checked with `scripts/audit-internal-links.js`.

| Check | Result |
|---|---|
| Sitemap pages | 168 |
| Distinct internal link targets per page (sum) | 5400 |
| Orphan URLs (no internal inbound link) | 0 |
| Cross-language link errors (ES/FR page linking to an EN path or vice versa) | 0 |
| Links without discernible anchor text | 0 |
| Tool pages linking to their own guide | 72 / 72 (24 tools x 3 languages) |
| Guides linking back to their tool | 72 / 72 |

Because both directions were already complete and every page has at least one inbound link, **no internal-link edit was made in this phase**. Adding links purely to raise a count would have been filler. The map below is the verified structure to build on.

## Hub structure

| Page | Inbound | Outbound | Role |
|---|---|---|---|
| `premium.html` | 58 | 32 | Popular tool |
| `blog.html` | 58 | 55 | Content hub |
| `community.html` | 58 | 8 | Trust page |
| `privacy.html` | 58 | 31 | Trust page |
| `index.html` | 56 | 32 | Global hub (header/footer links) |
| `es/index.html` | 56 | 32 | Global hub (header/footer links) |
| `fr/index.html` | 56 | 32 | Global hub (header/footer links) |
| `es/premium.html` | 56 | 32 | Popular tool |
| `fr/premium.html` | 56 | 32 | Popular tool |
| `es/blog.html` | 56 | 55 | Popular tool |

The header and footer carry most inbound weight, so the top of that table is structural rather than editorial. That is expected for a 168-page static site and is not a defect.

## Least-linked pages

| Page | Inbound | Outbound |
|---|---|---|
| `blog-text-summarizer.html` | 2 | 32 |
| `es/blog-text-summarizer.html` | 2 | 32 |
| `fr/blog-text-summarizer.html` | 2 | 32 |
| `blog-cv-guide.html` | 3 | 32 |
| `es/blog-cv-guide.html` | 3 | 32 |
| `fr/blog-cv-guide.html` | 3 | 32 |
| `blog-image-compression.html` | 3 | 32 |
| `es/blog-image-compression.html` | 3 | 32 |
| `fr/blog-image-compression.html` | 3 | 32 |
| `blog-grammar-guide.html` | 3 | 32 |
| `es/blog-grammar-guide.html` | 3 | 32 |
| `fr/blog-grammar-guide.html` | 3 | 32 |

All of these still have at least one inbound link from within their own language cluster, so none is orphaned.

## Tool to guide pairs (all 24 verified in all 3 languages)

| Tool | Guide | Relationship |
|---|---|---|
| `unit-converter.html` | `blog-unit-conversion.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `typing-test.html` | `blog-typing-speed.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `image-compressor.html` | `blog-image-compression.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `grammar-checker.html` | `blog-grammar-guide.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `qr-code-generator.html` | `blog-qr-codes.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `base64-tool.html` | `blog-base64.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `color-converter.html` | `blog-color-tools.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `json-formatter.html` | `blog-json-tools.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `love-calculator.html` | `blog-love-calculator.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `math-sprint.html` | `blog-math-sprint.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `wordstorm.html` | `blog-wordstorm.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `word-scramble.html` | `blog-word-scramble.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `reaction-time-test.html` | `blog-reaction-time.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `sip-calculator.html` | `blog-sip-investing.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `loan-emi.html` | `blog-loan-emi.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `fee-calculator.html` | `blog-freelance-finance.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `cv-maker.html` | `blog-cv-guide.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `ai-bio-generator.html` | `blog-linkedin-bio.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `text-summarizer.html` | `blog-text-summarizer.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `text-suite.html` | `blog-text-suite.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `article-outline.html` | `blog-content-outline.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `prompt-studio.html` | `blog-ai-prompts.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `password-generator.html` | `blog-password-security.html` | Tool links out to the guide; the guide links back with the tool CTA. |
| `premium.html` | `blog-premium-bundles.html` | Tool links out to the guide; the guide links back with the tool CTA. |

## Language-cluster rule observed in the markup

- English pages link with root-relative paths (`/text-suite.html` or `text-suite.html`).
- Spanish pages link with `/es/...` and French pages with `/fr/...`, including their hreflang alternates.
- Every page in the sitemap declares `en`, `es`, `fr` and `x-default` alternates; canonical URLs match their own path exactly (0 mismatches across 168 pages).

## Where a future linking pass would add value

Not done here, because it would require new content to link to rather than just more links:

- Game pages (`math-sprint`, `word-scramble`, `wordstorm`, `reaction-time-test`) link to their guides, but there is no cross-game comparison page, so each game competes for the same "brain training" intent.
- Finance calculators link to their guides individually; there is no single page that explains which calculator fits which question.
- The three trust pages (`about`, `privacy`, `terms`) are linked from the footer only. A contextual link from the pages that handle input (contact, community, and the tools that send text to a service) would reduce the distance between a data question and its answer.
