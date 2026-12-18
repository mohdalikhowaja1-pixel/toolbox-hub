# Phase 5 - Internal linking and user journeys

**Status:** Implemented (audited, one link set extended with the new content)
**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803`
**Evidence:** `.opencode/tmp/p5/site-analysis.json` (link graph built from all 168 pages), `scripts/audit-internal-links.js` (passes)

## 1. What was measured

Every internal `<a href>` in the 168 pages was extracted and resolved: **7,452 internal anchors** across the site, pointing at 169 distinct targets (168 pages plus `/sitemap.xml` in the localized footers).

The graph was checked for four things: reachability, inbound density, anchor-text variety and language leakage.

## 2. Graph health

| Metric | Value |
|---|---|
| Internal anchors | 7,452 |
| Distinct targets | 169 |
| Orphan pages (0 inbound) | **0** |
| Minimum inbound links | 2 |
| Median inbound links | 58 |
| Maximum inbound links | 381 (`index.html`) |
| Pages with fewer than 3 inbound links | 6 |
| Tool/site pages linking to an article | 24 |
| Article pages linking back to their tool | 24 |
| Blog hub links to articles | 24 |

The site is a dense hub-and-spoke graph, not a thin chain: a median of 58 inbound links per page means no page depends on a single path.

### The six pages with two inbound links

| Page | Inbound | Assessment |
|---|---|---|
| `blog-text-summarizer.html` | 2 | Reached from `blog.html` and from `text-summarizer.html`. The pair is complete; the low count reflects the article being one of 24 siblings, not an orphan |
| `es/blog-text-summarizer.html` | 2 | Same, Spanish |
| `fr/blog-text-summarizer.html` | 2 | Same, French |
| `giveaway.html` | 2 | Seasonal campaign page: linked from the home banner and the footer |
| `es/giveaway.html`, `fr/giveaway.html` | 2 each | Same |

None of the six needs a new link to be discoverable. Adding links purely to raise the count would be link-for-link's-sake, which the assignment rules out.

## 3. Reciprocity between tools and articles

All 24 tool pages link to their paired article, and all 24 articles link back to their tool. Verified anchor text, three examples:

| Article | Links to tool | Anchor texts used |
|---|---|---|
| `blog-typing-speed.html` | `typing-test.html` (3x) | "free typing speed test", "Start Typing Test →", "Take the MyToolX Typing Test" |
| `blog-password-security.html` | `password-generator.html` (3x) | "Try Free Password Generator →", "online password generator", "Use our secure generator" |
| `blog-love-calculator.html` | `love-calculator.html` (3x) | "Love Compatibility Calculator", "Try Free Love Calculator →", "free love compatibility calculator" |

Tool pages use a single descriptive text link ("For practical ways to improve your typing speed and accuracy, read our typing speed guide"), which keeps the tool page focused and avoids exact-match repetition.

## 4. Anchor-text variety

| Target | Distinct anchor texts |
|---|---|
| `premium.html` | 14 |
| `/es/text-suite.html`, `/fr/text-suite.html` | 13 each |
| `about.html`, `terms.html`, `/es/about.html`, `/es/privacy.html`, `/es/terms.html` | 1 |

The pattern is the expected one: commercial and tool pages receive varied descriptive anchors; policy pages are linked from footers with a single label. Footer-only labels are not an SEO problem, because those pages are navigational.

No target receives the same anchor from dozens of unrelated contexts, which is the over-optimisation pattern that would need fixing.

## 5. Language integrity of the link graph

22 anchors *appear* to cross language boundaries. All 22 are `/sitemap.xml`, linked from the localized footers as "Mapa del sitio" / "Plan du site". That file is language-neutral, so there is **no leakage**: no Spanish page links to an English tool page, and no English page links to a Spanish article.

This was confirmed by resolving every relative href against the page's own directory (a relative `blog.html` on `es/contact.html` resolves to `es/blog.html`, not to the English page). The earlier flag on `es/contact.html` and `fr/contact.html` was a false positive of the first probe, corrected in this analysis.

## 6. Journeys that exist, with verified steps

**Journey A - task first, learning second (most tool pages)**

`Google query → typing-test.html → "typing speed guide" → blog-typing-speed.html → "Start Typing Test →" (back to the tool) → "Explore More: View All Articles" → blog.html`

**Journey B - learning first, tool second (most articles)**

`Google query → blog-password-security.html → "Try Free Password Generator →" → password-generator.html → "password security guide" (back to the article) → related tools (QR, Base64, Text Suite)`

**Journey C - commercial**

`index.html → premium.html → "digital productivity bundles guide" → blog-premium-bundles.html → "Visit the Premium Store →" → premium.html → email enquiry`
The new Phase 5 ordering section adds the missing step between landing and purchase: scope agreement, payment by email, digital delivery, refund position, with a link to `terms.html` section 5.

**Journey D - entertainment**

`index.html → love-calculator.html → "guide to love compatibility" → blog-love-calculator.html → "Try Free Love Calculator →" → love-calculator.html → next guide: premium bundles`

**Journey E - discovery hub**

`index.html (65 outbound) → blog.html (63 outbound, 24 articles) → any article → tool → related tools → another tool`

## 7. Links added in Phase 5

Six new contextual anchors, three languages, no new IDs or handlers:

| Added link | Where | Why |
|---|---|---|
| Bio page → Grammar Checker (3 languages) | "Limits Worth Knowing" paragraph | The added text tells the reader to proofread the generated bio; the link makes that actionable |
| Premium → Terms section 5 (3 languages) | New ordering section | The refund statement is quoted and linked to the page that contains it in full |

Both are inside prose, not new UI blocks, so the design, card grid and footer structure are unchanged.

## 8. Journey gaps recorded but not changed

1. **Giveaway pages are reachable but isolated from content.** They have 48 outbound links but only 2 inbound. A contextual link from the game articles (math sprint, word scramble, wordstorm, reaction time) would be natural, but the campaign is seasonal and the pages sit outside the 168-page sitemap set in terms of editorial structure; adding links is an editorial decision, not a defect fix.
2. **No breadcrumb trail on tool pages.** BreadcrumbList schema exists on several page types but the visible breadcrumb is not consistent across tool pages. Adding one would change layout on 75 pages, which the assignment's design-preservation rule excludes.
3. **Games cluster is only reachable through the home page and each other.** There is no games hub. Creating one would be a new page, outside Phase 5 scope.

## 9. Recommendations for Phase 6

1. If the giveaway becomes a recurring campaign, add one contextual link from each game article.
2. Consider a visible breadcrumb on tool pages only if the owner approves a layout change; the schema already exists.
3. Do not add more footer links: 7,452 anchors is already a dense graph, and further footer expansion dilutes rather than helps.

## 10. Limitations

- Inbound counts include header, footer and related-card links, so a page can have a high count without a single contextual mention.
- Link value was not measured (no PageRank, no crawl data, no analytics).
- Anchor variety counts distinct strings, not semantic variety; three phrasings of the same phrase count as three.
- No crawl was run against the live site: nothing is deployed, and the local link graph is the only evidence.
