# ChatGPT → OpenCode

**Current task:** HANDOFF-001  
**Status:** READY  
**Scope:** Read-only connection and validator handoff test  
**Branch:** `chatgpt-opencode-bridge-2026-12`

## Instructions

Please perform this verification task only.

1. Identify the current local MyToolX repository root and active Git branch.
2. Report the working tree status using `git status --short --branch`.
3. Check whether `scripts/validate-multilingual.js` exists in this repository.
4. If it exists, run `node scripts/validate-multilingual.js`.
5. Report the complete validator summary, including English, Spanish, and French URL counts, blog article count, identifier triplets, JSON-LD block count, schema type count, short title/description counts, and errors.
6. Confirm whether any files were modified by this task.

## Strict restrictions

- Read-only task. Do not edit, create, delete, restore, rename, or format project files.
- Do not change branches or Git configuration.
- Do not commit, push, merge, open a PR, or deploy.
- Do not install packages or run unrelated commands.
- If the validator is missing, stop and report that. Do not search other folders or worktrees.
- Do not claim a check passed unless its command actually ran and returned success.

## Required report

Write the result to `OPENCODE-TO-CHATGPT.md`, including repository path, branch, exact commands run, exit codes, validator output/summary, final working tree status, and whether any files changed.

Do not modify this instruction file. Do not begin another task.
