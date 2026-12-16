# Phase 5 - Change log

**Branch:** `phase5-multilingual-content-seo-2026-12`
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803` (Phase 4 tip; unchanged throughout)
**Frozen backup:** `origin/backup/phase4-pre-deepseek-2026-12-14` = `2ce0147fa1044755a230605b55f7c5c296494ada` (unchanged)
**Remote:** nothing pushed. **Production:** nothing merged or deployed.

Every batch is a separate, revertible commit. Commits are listed in order with the exact file list and the command that undoes each one.

## Batch 0 - Preflight (no commit)

| Item | Value |
|---|---|
| Objective | Confirm the baseline before editing |
| Phase 4 branch | `phase4-deepseek-content-seo-2026-12` at `0f7eb1b`, working tree clean |
| Frozen backup | `origin/backup/phase4-pre-deepseek-2026-12-14` = `2ce0147` |
| Phase 5 worktree | `.opencode/worktrees/phase5` |
| Phase 5 branch | `phase5-multilingual-content-seo-2026-12`, created from `0f7eb1b` |
| Snapshot | `.opencode/backups/phase5-pre-edit-0f7eb1b.zip`, 15,723,189 bytes, 229 files, SHA-256 `f354697e73609703af598f09d7b0b25a2164a896960d11ab5a38827a4234578d` |
| Manifest | `.opencode/backups/phase5-pre-edit-0f7eb1b.sha256.txt`, 229 file rows, all re-verified after extraction |
| Recovery | `git archive --format=zip -o .opencode/backups/phase5-pre-edit-0f7eb1b.zip 0f7eb1b` reproduces the snapshot |

## Batch L1 - `530bc2f` - Spanish register consistency

**Objective:** remove peninsular plural possessives from pages that otherwise address the reader with tú.

| File | Change |
|---|---|
| `es/blog.html` | "vuestros nombres" → "los nombres de dos personas" |
| `es/blog-love-calculator.html` | 4 occurrences: "vuestros nombres" ×2, "vuestra puntuación" → "la puntuación de compatibilidad", "vuestra afinidad" → "la afinidad simbólica" |

```
git revert --no-edit 530bc2f
```

## Batch C1 - `ead93c4` - Bio Generator: parsing rules, outputs, limits

**Objective:** explain what the generator does with the input, verified from `generateBioText()`.

| File | Change |
|---|---|
| `ai-bio-generator.html` | +3 sections ("How to Fill the Form So the Output Is Usable", "What Each Platform Output Contains", "Limits Worth Knowing"), +2 FAQ items (5 JSON lines) |
| `es/ai-bio-generator.html` | equivalent sections + 2 FAQ items (visible + schema) |
| `fr/ai-bio-generator.html` | equivalent sections + 2 FAQ items (visible + schema) |

Word counts: EN 314 → 660, ES 351 → 712, FR 369 → 730.

```
git revert --no-edit ead93c4
```

## Batch C2 - `6631dff` - Premium page: ordering steps and purchasing FAQ

**Objective:** give the commercial page a purchase path consistent with `terms.html` sections 4 and 5.

| File | Change |
|---|---|
| `premium.html` | + ordering section (`id="ordering"`), + purchasing Q&A section (`id="premium-faq")`, + Terms link |
| `es/premium.html` | equivalent, same IDs |
| `fr/premium.html` | equivalent, same IDs |

Word counts: EN 352 → 591, ES 449 → 726, FR 455 → 731.

```
git revert --no-edit 6631dff
```

## Batch C3 - `3d17843` - Password generator: entropy, guarantees, limits

**Objective:** replace a vague strength claim with checkable arithmetic and state the tool's limits.

| File | Change |
|---|---|
| `password-generator.html` | + entropy table (lengths 8-32), + "What the Generator Guarantees", + "What It Cannot Do"; FAQ answer softened in visible copy and schema |
| `es/password-generator.html` | equivalent + softened FAQ |
| `fr/password-generator.html` | equivalent + softened FAQ |

Word counts: EN 321 → 640, ES 355 → 695, FR 416 → 762.

```
git revert --no-edit 3d17843
```

## Batch C3a - `4734c78` - Decimal separator alignment

**Objective:** keep the new ES/FR entropy table on the site's dot-decimal numeric convention instead of introducing comma decimals.

| File | Change |
|---|---|
| `es/password-generator.html` | `3,6` → `3.6`, `51,7` → `51.7`, and the remaining table values |
| `fr/password-generator.html` | same |

```
git revert --no-edit 4734c78
```

## Batch C4 - `2b82def` - Grammar checker: data flow, word cap, fix list

**Objective:** disclose on the tool page what the privacy policy only described in general terms.

| File | Change |
|---|---|
| `grammar-checker.html` | + "What Happens to Your Text When You Click Correct Text", + "How to Read the Change List", + "Choosing the Right Language" |
| `es/grammar-checker.html` | equivalent sections |
| `fr/grammar-checker.html` | equivalent sections |

Word counts: EN 325 → 596, ES 386 → 688, FR 397 → 703.

```
git revert --no-edit 2b82def
```

## Batch L2 - `93f71b6` - Image compressor: missing ES/FR section

**Objective:** close a translation-completeness gap (the English page had a section the Spanish and French pages lacked).

| File | Change |
|---|---|
| `es/image-compressor.html` | + "Cómo equilibrar dimensiones, calidad y tamaño del archivo" |
| `fr/image-compressor.html` | + "Comment équilibrer dimensions, qualité et poids du fichier" |

Word counts: ES 382 → 564, FR 375 → 552.

```
git revert --no-edit 93f71b6
```

## Batch B9/B10 - `061c2be` - Artifacts and handover

**Objective:** record the phase in reviewable documents.

The eleven artifacts and `PHASE5-HANDOVER-2026-12.md` were committed together in `061c2be`. Splitting them into two commits would have added no review value: neither changes site behaviour, and both reference each other's file names.

| File | Purpose |
|---|---|
| `.opencode/artifacts/phase5-keyword-research-168-pages.md` | Keyword and intent map for all 168 pages |
| `.opencode/artifacts/phase5-search-intent-and-cannibalization.md` | Intent split, pair overlaps, verdicts |
| `.opencode/artifacts/phase5-content-quality-review.md` | What changed and why, with claim verification |
| `.opencode/artifacts/phase5-localization-review.md` | ES/FR parity, register, punctuation, completeness |
| `.opencode/artifacts/phase5-internal-linking-and-user-journeys.md` | Link graph, six weak pages, five journeys |
| `.opencode/artifacts/phase5-policy-consistency-review.md` | Claims vs code, disclosure gaps |
| `.opencode/artifacts/phase5-validation-report.md` | Commands, results, exclusions |
| `.opencode/artifacts/phase5-change-log.md` | This file |
| `.opencode/artifacts/phase5-future-improvement-roadmap.md` | Sequenced Phase 6/7 proposals |
| `.opencode/artifacts/phase5-owner-decisions.md` | Decisions the owner must make |
| `.opencode/artifacts/phase5-restore-and-rollback-guide.md` | Recovery procedure |

Artifacts are documentation only; they change no site behaviour.

```
git revert --no-edit 061c2be
```

`PHASE5-HANDOVER-2026-12.md` at the repository root is part of the same commit. Reverting it leaves the site files untouched.

## Files changed, cumulative

16 site files across 8 documentation-relevant batches (plus 11 artifacts and the handover):

```
ai-bio-generator.html            es/ai-bio-generator.html        fr/ai-bio-generator.html
password-generator.html          es/password-generator.html      fr/password-generator.html
grammar-checker.html             es/grammar-checker.html         fr/grammar-checker.html
premium.html                     es/premium.html                 fr/premium.html
image-compressor.html (ES/FR only)  es/image-compressor.html     fr/image-compressor.html
es/blog.html                     es/blog-love-calculator.html
```

**Not changed:** every other page, `sitemap.xml`, `robots.txt`, `ads.txt`, all CSS and JS files, the Chrome extension, the build/hosting configuration and any file on another branch.

## Reverting the whole phase

Preferred (keeps history):

```
git revert --no-edit 93f71b6 2b82def 4734c78 3d17843 6631dff ead93c4 530bc2f
```

Nuclear option (only if the branch is discarded, never on a shared branch):

```
git checkout phase5-multilingual-content-seo-2026-12
git reset --hard 0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803
```

The second command destroys the branch's Phase 5 commits; the pre-edit snapshot restores the file content either way.

## Rollback checkpoints

| Checkpoint | Commit / file |
|---|---|
| Before any Phase 5 edit | `0f7eb1b` + `.opencode/backups/phase5-pre-edit-0f7eb1b.zip` |
| After Spanish register fixes | `530bc2f` |
| After content batches C1-C4 | `2b82def` |
| After localisation fix L2 | `93f71b6` |
| After artifacts and handover | `061c2be` |

## Commit sequence at handover

```
061c2be  Phase 5 B9/B10: add eleven phase artifacts and the handover document
2bcf67e  Phase 5 B9a: correct artifact commit references in the change log
93f71b6  Phase 5 L2: restore missing image-compressor guidance in ES and FR
4734c78  Phase 5 C3a: align entropy table decimals with the site's dot-decimal numeric convention
2b82def  Phase 5 C4: document grammar checker data flow, word cap and fix list (EN/ES/FR)
3d17843  Phase 5 C3: explain entropy, guarantees and limits of the password generator (EN/ES/FR)
6631dff  Phase 5 C2: add ordering steps and purchasing FAQ to Premium page (EN/ES/FR)
ead93c4  Phase 5 C1: document Bio Generator parsing rules, outputs and limits (EN/ES/FR)
530bc2f  Phase 5 L1: neutralise ES register inconsistencies in blog pages
```

This section was added in the commit after `2bcf67e`; `git log --oneline -1` shows the branch tip at any time. Reverting the documentation commits (`061c2be`, `2bcf67e`, and the tip) removes only documentation.

## Commit hygiene notes

- No force push, no rebase, no `reset --hard` on any existing commit.
- No commit touches `main`, `safe-maintenance-audit`, `phase4-deepseek-content-seo-2026-12` or any backup ref.
- `git diff --check` reports CR artefacts only (374 added lines end with CR because the repository blobs store CRLF); 0 real whitespace defects.
- No credentials, tokens or personal data were added to any file.
