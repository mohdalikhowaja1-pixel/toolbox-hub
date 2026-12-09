# ChatGPT → OpenCode

**Current task:** HANDOFF-002  
**Status:** READY  
**Scope:** Inspect a narrowly scoped local report-writing permission; no configuration changes  
**Branch:** `chatgpt-opencode-bridge-2026-12`

## Objective

Find the safest way for OpenCode to write its task report to one dedicated local file without granting general repository edit or Git push permissions.

## Exact target

`.opencode/shared-workspace/OPENCODE-TO-CHATGPT.md`

The local folder may not exist in the current checkout because the handoff workspace is on a separate remote branch. Do not create it or switch branches during this inspection.

## Instructions

1. Reconfirm repository root, active branch, and current Git status.
2. Read the existing local OpenCode configuration and relevant local policy/AGENTS instructions.
3. Identify the exact permission syntax and precedence supported by the installed OpenCode version for allowing a write to one exact file path only.
4. Determine whether a path-scoped permission can safely allow writing only the report file while leaving all other edits as ask/deny.
5. Report whether this is technically possible, the exact minimal proposed configuration diff (if any), and any risks or limitations.
6. Explain how the report file could be transferred to the GitHub handoff branch without granting OpenCode Git push, token, or GitHub API write access.

## Strict restrictions

- Inspection only. Do not edit, create, delete, rename, format, or restore any files.
- Do not change `opencode.jsonc`, AGENTS.md, skills, permissions, policies, saved approvals, or security settings.
- Do not fetch, switch branches, create worktrees, commit, push, merge, open PRs, or deploy.
- Do not install packages or run unrelated commands.
- Do not request, read, print, or transmit credentials, tokens, cookies, or secrets.
- Keep Auto Accept OFF and preserve every existing deny rule and ask gate.
- If the exact permission semantics cannot be verified from local documentation/configuration, say so. Do not guess.

## Required response

Return repository root, branch, initial/final Git status, files inspected, exact permission semantics verified, proposed minimal diff (not applied), and the safest next step.

Stop after HANDOFF-002. Do not begin another task.
