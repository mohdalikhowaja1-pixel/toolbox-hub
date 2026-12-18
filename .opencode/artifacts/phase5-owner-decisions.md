# Phase 5 - Owner decisions required

**Status:** Awaiting owner approval
**Branch:** `phase5-multilingual-content-seo-2026-12`, tip `93f71b6` at the time of writing
**Nothing in this document has been actioned.** Each item is a decision only the project owner can take; Phase 5 stopped at the point where the facts stop and judgement begins.

**Priority order:** D1 and D2 are blocking for any future release. D3-D6 shape future content batches. D7-D11 are recorded so they are not rediscovered.

---

## D1 - Sponsored referral link with no reader-facing disclosure  (blocking)

**What exists.** A header call-to-action labelled "💼 Remote Jobs →" links to `refer.micro1.ai/referral/jobs?referralCode=87002b6a-...&utm_source=referral`, with `target="_blank" rel="sponsored noopener"`, on **162 of 168 pages** in all three languages. It is absent from the three `community` pages and the three `giveaway` pages. No sentence on the page or in the privacy policy says the link is a referral or that MyToolX may benefit.

**Why Phase 5 did not act.** The assignment forbids inventing a disclosure, removing the link, or altering it. The correct wording depends on the actual relationship (account credit, cash commission, or nothing), which only the owner knows. `rel="sponsored"` is a search-engine signal, not a reader disclosure.

**Decision needed:** what the relationship is, and therefore what the disclosure says.

**Proposed wording (owner may edit; not applied):**

- EN: "The Remote Jobs link in the header is a referral link. If you sign up through it, MyToolX may receive a referral benefit at no extra cost to you."
- ES: "El enlace Empleos remotos del encabezado es un enlace de referido. Si te registras a través de él, MyToolX puede recibir un beneficio de referido sin coste adicional para ti."
- FR: "Le lien Emplois à distance dans l'en-tête est un lien de parrainage. Si vous vous inscrivez via ce lien, MyToolX peut recevoir un avantage de parrainage, sans coût supplémentaire pour vous."

**Placement options:** (a) new subsection in `privacy.html` section 1, translated in three languages - smallest diff; (b) one line in the shared footer - visible on every page but touches 162 files; (c) keep the link and add the sentence only on pages where the header appears, which is the same 162 files.

**If the answer is "no benefit of any kind",** the link still deserves a note only if the URL carries a referral code, because the code itself implies tracking. That is a legal judgement, not an SEO one.

---

## D2 - AdSense / analytics consent for EEA and UK visitors  (blocking)

**What exists.** `adsbygoogle.js` (`ca-pub-3410254230554312`) and `gtag` (`G-W8KM3G3BYL`) on 165 pages. No consent management platform, no `fundingchoices` message, no cookie banner anywhere in the repository.

**Why it matters.** Google's EU user consent policy requires a Google-certified CMP for ads served to EEA/UK users. The repository cannot show whether the AdSense account is configured for non-personalised ads or has a CMP attached in the dashboard.

**Decision needed:** confirm whether a CMP is active in the AdSense dashboard. If not, either enable one there (no code change) or approve adding one to the site.

**Phase 5 action taken:** none. Adding a third-party script is a production change.

---

## D3 - Spanish opening question mark `¿`

**Measurement.** 288 Spanish question sentences end in `?` without an opening `¿`, across all 56 Spanish pages. This is a pre-existing, site-wide convention (31 files were changed to remove the marks before Phase 5). Phase 5 followed it and did not reverse it.

**Consequence.** To a Spanish reader, sentences such as "Se paga en este sitio web?" read as statements with a question mark. This is a readability and credibility issue in Spanish, not an SEO issue.

**Decision needed:** keep the convention (and document it as intentional) or restore the opening marks in a single reviewable batch.

**Agent recommendation:** restore them, in one batch, on the pages a native reviewer has approved. It is the only option that makes Spanish read correctly. The reason it is not done unilaterally is that it reverses an explicit earlier owner decision across 56 files.

---

## D4 - Decimal separator convention

**Measurement.** ES body copy: 44 comma decimals, 58 dot decimals across 7 pages. FR: 44 comma, 42 dot across 7 pages. The fee, SIP, loan and unit pages use dots because the calculators format numbers with `toLocaleString('en-US')`.

**Decision needed:** one rule for the whole site. Either:

- **dot decimals everywhere** (matches calculator output and existing numeric pages), or
- **locale-correct decimals in prose** (comma in ES/FR) and accept that the calculator output differs from the prose around it, or
- **locale-correct both**, which means changing number formatting in the calculators - a functional change, not a copy edit.

**Phase 5 action:** the new entropy table uses dots in all three languages, so it added no third convention. That is the only reason it is consistent today.

---

## D5 - "AI" in two product names

| Page | Claim | Mechanism |
|---|---|---|
| `ai-bio-generator.html` + ES/FR | Title and H1 say "AI Bio Generator" | Fixed string templates; no model is called |
| `grammar-checker.html` + ES/FR | H1 says "AI Grammar & Spelling Checker" | LanguageTool rule engine by default; the AI path is optional and second |

**Phase 5 action:** the bio page now states in "Limits Worth Knowing" that the wording comes from fixed templates. No rename.

**Decision needed:** whether to align the visible name with the mechanism. Renaming a URL breaks internal links, sitemap entries and hreflang, so it would be a release with 301 redirects. Renaming only the H1 and title is a smaller change but leaves `ai-bio-generator.html` as the file name.

---

## D6 - The unresolved keyword-difficulty question (LKD / HKD)

**Status: still unresolved from the assignment.** The Phase 4/5 briefs refer to "LKD" and "HKD" without defining them. Phase 5 did not invent a definition and did not report any difficulty score.

**What Phase 5 did instead:** every page in `phase5-keyword-research-168-pages.md` is described with observable categories - primary term, secondary terms, semantic terms, long-tail phrasing - and no numeric difficulty, volume, CTR or ranking value. Where a number would normally go, the document says it is not available.

**Decision needed:** either define LKD/HKD (and supply the data source), or confirm that difficulty metrics are out of scope and the categorical approach stands.

**Why this matters:** without the definition, any future "keyword difficulty" column would be fabricated. That is the one thing the assignment prohibits most clearly.

---

## D7 - Privacy policy gaps

Phase 5 read `privacy.html`, `terms.html` and their translations but did not edit them. Three gaps were found:

| Gap | Detail | Risk |
|---|---|---|
| AI provider not named | Section 1 says "an AI service"; the actual endpoint is `text.pollinations.ai` | Low; naming providers is best practice, not usually mandatory |
| LanguageTool not named in ES/FR | The English section names LanguageTool; the ES/FR sections refer to the checker generically | Low; parity issue rather than a legal one |
| Local storage not mentioned | `mtx-theme`, `mtx-reaction-best`, `mtx-wordscramble-best`, `mtx-wordscramble-count` store preferences and scores on the device | Low; nothing leaves the browser, but a completeness gap |

**Decision needed:** whether to close these in one policy batch. Phase 5 recommends doing it in the same batch as D1, so the disclosure work happens once.

---

## D8 - Four titles over 60 characters

`blog-love-calculator.html` (62), `blog-math-sprint.html` (67), `blog-wordstorm.html` (66), `fr/blog-word-scramble.html` (63).

Phase 4 reviewed these and left them; Phase 5 did the same. Google rewrites long titles, and rewriting them without impression or CTR data would be guesswork. **Decision needed:** wait for Search Console data (recommended), or approve a rewrite now.

---

## D9 - Native-language review

The Spanish and French copy added in Phase 5 was written by the same model that produced this report. Structural parity is proven by `scripts/validate-multilingual.js`; naturalness is not proven and is not claimed.

**Decision needed:** commission a native review of the 12 changed pages, or accept the copy as-is with the limitation documented (as Phase 4 did).

**Priority files:** `es/premium.html`, `fr/premium.html`, `es/grammar-checker.html`, `fr/grammar-checker.html`, `es/image-compressor.html`, `fr/image-compressor.html`, `es/ai-bio-generator.html`, `fr/ai-bio-generator.html`, `es/password-generator.html`, `fr/password-generator.html`, `es/blog.html`, `es/blog-love-calculator.html`.

---

## D10 - Browser test dependencies

`tests/browser-smoke.spec.cjs` and `tests/full-site-browser-audit.spec.cjs` exist, but the repository has no `package.json` and no `node_modules`, so neither can run. No responsive, console-error, keyboard or modal check was performed in Phase 5, and this report does not claim one.

**Decision needed:** approve adding a minimal `package.json` with Playwright (a dependency install and a new file in the repository), or accept static-only validation for this phase.

---

## D11 - Structural items deliberately not changed

| Item | Why not changed |
|---|---|
| `giveaway` pages have 2 inbound links | Seasonal campaign; a link from game articles is an editorial decision |
| No games hub page | Creating a page is outside Phase 5 scope |
| No visible breadcrumb on tool pages | Would change layout on 75 pages |
| `blog.html` and `index.html` both target generic "free online tools" phrasing | Removing or demoting either page is a structural change |
| `premium.html` has no checkout | None exists in the code; the page now states this explicitly rather than implying otherwise |

**Decision needed:** none immediately. Listed so a future phase does not "discover" them as new defects.

---

## Summary table

| ID | Decision | Blocking? | Phase 5 recommendation |
|---|---|---|---|
| D1 | micro1 referral disclosure | **Yes** | Decide the relationship, then one three-language batch |
| D2 | AdSense EEA/UK consent | **Yes** | Confirm dashboard CMP; add one only if absent |
| D3 | Spanish `¿` | No | Restore opening marks in one reviewed batch |
| D4 | Decimal separators | No | Pick one rule; dot matches calculator output |
| D5 | "AI" product names | No | Align visible claim, keep URLs |
| D6 | Define LKD/HKD | No | Define it or confirm difficulty metrics are out of scope |
| D7 | Privacy policy gaps | No | Fold into the D1 batch |
| D8 | Four long titles | No | Wait for Search Console data |
| D9 | Native proofreading | No | Commission for the 12 changed pages |
| D10 | Browser test dependencies | No | Approve a minimal Playwright setup |
| D11 | Structural items | No | Leave; listed for future phases |

## What Phase 5 did with each decision

Nothing was edited on the basis of an owner decision that had not been made. Every item above is either a pre-existing condition that was measured for the first time, or a gap that Phase 5 could not close without knowing a fact only the owner has.
