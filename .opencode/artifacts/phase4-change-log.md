# Phase 4 - Change log

| | |
|---|---|
| Branch | `phase4-deepseek-content-seo-2026-12` |
| Baseline | `2ce0147` (`backup/phase4-pre-deepseek-2026-12-14`) |
| Commits | `2a2c0f1` (B1), `e2e11bb` (B2), `d35bc98` (B3), plus the artifacts commit that carries this file |
| Model | `opencode/deepseek-v4.1-flash-free` (harness-reported identifier) |
| Deployed? | No. Local branch only; nothing merged, pushed or published. |

## Rule applied to every edit

A page was edited only when a defect was reproduced against the source on this branch, and the replacement wording was taken from the code or markup that actually drives the behaviour. No page received text to reach a word count, and no claim about rankings, volumes, reviews or commercial relationships was created.

## Commit B1 - `2a2c0f1` (21 files, +132 / -27)

Accuracy and localization defects.

| File | Change |
|---|---|
| `blog-math-sprint.html`, `es/blog-math-sprint.html`, `fr/blog-math-sprint.html` | "Multiplier / combo" replaced with the real scoring: one point plus current tier, one bonus point every seventh answer in a row, streak reset plus one-point deduction on a wrong answer. Taken from `gain = 1 + tierBonus + milestone`. |
| `blog-typing-speed.html`, `es/blog-typing-speed.html` | Removed the promise that 60+ WPM would "feel completely natural" within a month; replaced with an honest statement that progress varies. The French page already carried that hedge and was not edited. |
| `blog-word-scramble.html` | Removed "typing speed effortless"; the game is a 60-second word game with hint and skip costs, not a typing trainer. |
| `blog-linkedin-bio.html`, `es/blog-linkedin-bio.html` | "Will rank lower in search results" / "tendrás menos posibilidades" changed to a likelihood, not a certainty. The French page was already hedged. |
| `blog-qr-codes.html`, `es/blog-qr-codes.html`, `fr/blog-qr-codes.html` | Removed the Wi-Fi QR claim. The generator has one "Target Link or Text" input and cannot encode a `WIFI:` payload; the articles now explain that and note the privacy implication of a printed Wi-Fi code. |
| `blog-love-calculator.html`, `es/blog-love-calculator.html`, `fr/blog-love-calculator.html` | Consonant-based number relabelled from Expression Number to Personality Number, with a terminology note. Tool logic untouched. |
| `es/blog-reaction-time.html` | "La el hardware" → "El hardware". |
| `fr/blog-reaction-time.html` | "La le matériel" → "Le matériel". |
| `es/base64-tool.html` | "en vuestro servidor" → "en nuestro servidor" (FAQ answer, visible and JSON-LD). |
| `es/love-calculator.html` | "en vuestro servidor" → "en nuestro servidor" (2 places), "al introducir nuestros nombres" → "al introducir los nombres" (2 places). |
| `contact.html`, `es/contact.html`, `fr/contact.html` | Added "Before you send a message" guidance and a three-question FAQ (delivery via Web3Forms, no account needed, how to report a tool result). Form markup, `action`, `access_key`, honeypot and all input names are unchanged. |

## Commit B2 - `e2e11bb` (3 files, +42)

| File | Change |
|---|---|
| `unit-converter.html`, `es/unit-converter.html`, `fr/unit-converter.html` | Added an "Exact Factors" reference: km/mi 0.621371, m/ft 3.28084, in/cm 2.54, kg/lbs 2.20462, the °C/°F formulas, the two-to-four-decimal output, and the fact that only ten directions exist. Every figure was read from the conversion function; no script line changed. |

## Commit B3 - `d35bc98` (78 files, +228 / -144)

| File | Change |
|---|---|
| `sip-calculator.html`, `es/sip-calculator.html`, `fr/sip-calculator.html` | Added a scope note: lump sum plus fixed monthly contribution, monthly compounding at the entered annual rate, no step-up, exit load, expense ratio or tax; gain never displayed below zero; a planning estimate, not investment advice. |
| `loan-emi.html`, `es/loan-emi.html`, `fr/loan-emi.html` | Added a scope note: fixed rate for the whole term, standard amortisation formula, no processing fees, insurance, prepayment charges or rate changes; an estimate, not a loan offer. |
| 72 article pages (`blog-*.html`, `es/blog-*.html`, `fr/blog-*.html`) | JSON-LD `author` changed from `Organization` to `Person`, keeping the name and adding the matching about-page URL. `publisher` remains `Organization`. No visible copy changed. All blocks re-parsed; schema counts unchanged. |

## Changes deliberately NOT made

| Item | Why not |
|---|---|
| `refer.micro1.ai` sponsored link (162 pages) | The compensation arrangement is not recorded anywhere in the repository or the deployed HTML. Adding a disclosure would mean inventing the arrangement; removing the link could destroy a real revenue source. Documented as P1 in the policy review with three options for the owner. |
| Inverted question marks in Spanish (232 question marks, 0 `¿`) | Not an oversight: `origin/spanish-punctuation-cleanup` contains committed work titled "Remove inverted question marks from Spanish copy" across 31 files. Reversing an owner decision was out of scope. |
| Five titles above 60 characters | No CTR or ranking data to justify the change. Recorded in the validation report instead. |
| Expanding all 168 pages | Measured content is already substantive: minimum 265 words, median 534 words in the main content area. Inflating pages to hit a number would violate the assignment's own no-filler rule. The thinnest pages are listed in the page-by-page audit as follow-up candidates. |
| Adding internal links | The graph is already complete: 72/72 tool-to-guide links, 72/72 guide-to-tool links, zero orphan URLs, zero cross-language errors. Adding more would have been filler. |
| Editing any tool logic, calculation, id, event handler or API call | Out of scope by the assignment. The multilingual validator confirms id/function/handler sequences are identical across EN/ES/FR after every batch. |

## Verification run after each batch

After B1, B2 and B3 the full local suite was re-run: `validate-multilingual.js`, `audit-seo-metadata.js`, `audit-faq-parity.js`, `audit-internal-links.js`. All passed with exit code 0. Details and limitations are in `phase4-validation-report.md`.
