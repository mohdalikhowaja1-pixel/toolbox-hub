# Phase 5 - Restore and rollback guide

**Purpose:** restore the repository to its exact pre-Phase-5 state, or undo a single Phase 5 batch, without destructive history operations.
**Applies to:** branch `phase5-multilingual-content-seo-2026-12` and anything derived from it.
**Baseline:** `0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803` (Phase 4 tip)
**Frozen backup (not touched by this phase):** `origin/backup/phase4-pre-deepseek-2026-12-14` = `2ce0147fa1044755a230605b55f7c5c296494ada`

---

## 1. Recovery assets

| Asset | Path | Detail |
|---|---|---|
| Pre-edit source snapshot | `.opencode/backups/phase5-pre-edit-0f7eb1b.zip` | `git archive` of `0f7eb1b`; **15,723,189 bytes**, 229 files |
| Snapshot checksum | `.opencode/backups/phase5-pre-edit-0f7eb1b.sha256.txt` | Archive SHA-256 `f354697e73609703af598f09d7b0b25a2164a896960d11ab5a38827a4234578d`; 229 per-file rows |
| Git recovery point | commit `0f7eb1b` on `phase4-deepseek-content-seo-2026-12` | Unchanged; verified at the start and end of the phase |
| Worktree | `.opencode/worktrees/phase5` | Isolated; `main` and `safe-maintenance-audit` were never checked out or modified |

The snapshot was verified three ways before the first edit:

1. archive SHA-256 matched the recorded value;
2. each extracted file's SHA-256 matched the manifest row;
3. `git --work-tree=<extracted> diff --stat 0f7eb1b` produced **no output** (identical trees), and a second extraction produced the same hashes.

Re-create the snapshot at any time:

```bash
git archive --format=zip -o .opencode/backups/phase5-pre-edit-0f7eb1b.zip 0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803
```

### Handover exports

Two convenience exports were produced at the end of the phase, under `.opencode/backups/` (untracked):

| Export | How to regenerate |
|---|---|
| Phase commits as mail patches | `git format-patch 0f7eb1b..HEAD --stdout > .opencode/backups/phase5.patch` |
| Final source tree | `git archive --format=zip -o .opencode/backups/phase5-final.zip HEAD` |

Their sizes and SHA-256 values are reported to the owner in the Phase 5 completion report. They are exports, not the recovery point of record: the pre-edit snapshot above is.

---

## 2. Undo the whole phase (preferred: keep history)

From the Phase 5 worktree, with a clean tree:

```bash
git revert --no-edit 93f71b6 2b82def 4734c78 3d17843 6631dff ead93c4 530bc2f
```

That reverts, newest first:

| Commit | Batch | Files |
|---|---|---|
| `93f71b6` | L2 | `es/image-compressor.html`, `fr/image-compressor.html` |
| `2b82def` | C4 | `grammar-checker.html` + ES/FR |
| `4734c78` | C3a | `es/password-generator.html`, `fr/password-generator.html` |
| `3d17843` | C3 | `password-generator.html` + ES/FR |
| `6631dff` | C2 | `premium.html` + ES/FR |
| `ead93c4` | C1 | `ai-bio-generator.html` + ES/FR |
| `530bc2f` | L1 | `es/blog.html`, `es/blog-love-calculator.html` |

Documentation commits (artifacts and handover) are generic and can be reverted by their own SHAs; they change no site behaviour.

After reverting, confirm the tree matches the baseline:

```bash
git diff --stat 0f7eb1b HEAD -- '*.html' '*.xml' '*.js' '*.css'
```

The command must print nothing. If it prints anything, stop and investigate before continuing.

---

## 3. Undo one batch

```bash
git revert --no-edit <sha>
```

Each content batch is self-contained: it touches only its own topic's three language files (or two, for L2 and C3a). No batch depends on another. Reverting C3 alone leaves the C3a decimal alignment applied to a table that no longer exists, which is harmless but pointless; revert C3a then C3 in that case.

---

## 4. Discard the whole branch (destructive; only if the branch is abandoned)

```bash
git checkout phase5-multilingual-content-seo-2026-12
git reset --hard 0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803
```

**Warning:** this erases the Phase 5 commits from the branch. It is safe only because:

- nothing was pushed, so no shared history is rewritten;
- the pre-edit snapshot and `0f7eb1b` both still exist;
- no other branch points at these commits.

Do not run this on `main`, `safe-maintenance-audit`, the Phase 4 branch, or any backup ref.

---

## 5. Restore from the zip without git

If git history is unavailable, extract the snapshot over the working tree:

```powershell
Expand-Archive -Path .opencode\backups\phase5-pre-edit-0f7eb1b.zip -DestinationPath . -Force
```

Then verify every file against the manifest:

```powershell
Get-Content .opencode\backups\phase5-pre-edit-0f7eb1b.sha256.txt |
  ForEach-Object {
    $hash, $file = $_ -split '  ', 2
    $actual = (Get-FileHash -Algorithm SHA256 -Path $file).Hash.ToLower()
    if ($actual -ne $hash) { Write-Output "MISMATCH $file" }
  }
```

No `MISMATCH` line means the tree matches the pre-Phase-5 state exactly.

The zip contains the working tree, not the `.git` directory. It restores content; it does not restore commits.

---

## 6. Per-file restore of a single page

```bash
git checkout 0f7eb1b -- ai-bio-generator.html
```

Or, if history is gone:

```powershell
Expand-Archive -Path .opencode\backups\phase5-pre-edit-0f7eb1b.zip -DestinationPath .opencode\tmp\restore -Force
Copy-Item .opencode\tmp\restore\ai-bio-generator.html . -Force
```

---

## 7. Encoding warning

During Phase 5, a PowerShell `Get-Content -Raw` / `WriteAllText` round-trip corrupted UTF-8 accents in `es/premium.html` and `fr/premium.html` (mojibake such as `Ã©`). The files were restored with `git checkout --` and the edits re-applied with a UTF-8-safe editor.

**Rule for any future recovery:** do not read and rewrite HTML through PowerShell string cmdlets. Use `git checkout`, `git show > file` with byte redirection, or Node's `fs.readFileSync(path, 'utf8')` / `writeFileSync`. If a file is corrupted, restore it from git before doing anything else - do not attempt to repair the mojibake in place.

Verification after any restore:

```powershell
Select-String -Path *.html,es\*.html,fr\*.html -Pattern 'Ã|â€|Â' | Measure-Object
```

Zero matches is the expected result.

---

## 8. What rollback does **not** undo

Phase 5 made no external changes. Specifically:

- nothing was pushed to any remote;
- nothing was merged;
- nothing was deployed or published;
- no DNS, analytics, AdSense, Search Console or third-party setting was touched;
- no credential was created, used or rotated;
- no `package.json`, `node_modules` or build configuration was added.

Therefore reverting the commits is a complete reversal of this phase. The only artefacts that remain are the untracked `.opencode/backups/`, `.opencode/tmp/` and `.opencode/artifacts/` files, which are documentation and can be deleted independently.

---

## 9. Recovery verification checklist

After any restore, run all four checks and confirm the exact pass strings:

```bash
node scripts/validate-multilingual.js   # PASSED: multilingual static validation
node scripts/audit-seo-metadata.js      # MYTOOLX_SEO_METADATA_AUDIT_PASSED
node scripts/audit-faq-parity.js        # MYTOOLX_FAQ_AUDIT_PASSED
node scripts/audit-internal-links.js    # MYTOOLX_INTERNAL_LINK_AUDIT_PASSED
```

Then confirm the protected refs:

```bash
git rev-parse phase4-deepseek-content-seo-2026-12   # 0f7eb1b17b8f97a8c46138f4a0d168f8c68b9803
git rev-parse origin/backup/phase4-pre-deepseek-2026-12-14  # 2ce0147fa1044755a230605b55f7c5c296494ada
git rev-parse origin/main          # cf96516 (no local `main` branch exists in this worktree)
git rev-parse safe-maintenance-audit  # 6c6cea4
```

Those four values are read-only observations made at the end of the phase. Phase 5 created only `phase5-multilingual-content-seo-2026-12`; it wrote no other ref, no remote ref and no tag.

---

## 10. If a restore looks wrong

Stop. Do not improvise, do not `reset --hard` a second time, and do not edit files by hand to "fix" a mismatch.

1. Capture `git status`, `git log --oneline -10`, and the `MISMATCH` output.
2. Compare against `0f7eb1b` with `git diff --stat`.
3. Restore individual files from the zip if git is inconsistent.
4. Report to the owner with the exact failing output.

A partially restored tree that passes the four audits is still not verified until section 2's `git diff` prints nothing.
