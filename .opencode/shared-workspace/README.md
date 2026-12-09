# MyToolX Shared ChatGPT ↔ OpenCode Workspace

This folder is the shared handoff record for MyToolX work. It is deliberately isolated on branch `chatgpt-opencode-bridge-2026-12`; it is not the publishing branch and must not be merged or deployed without Ali's explicit approval.

## Files
- `CHATGPT-TO-OPENCODE.md`: latest task instructions authored by ChatGPT.
- `OPENCODE-TO-CHATGPT.md`: latest execution report authored by OpenCode.
- `TASK-QUEUE.md`: task state and sequence.
- `CONVERSATION-NOTES.md`: durable decisions, constraints, and project context. This is a concise working record, not a verbatim archive of every ChatGPT message.

## Operating protocol
1. ChatGPT writes one bounded task at a time to `CHATGPT-TO-OPENCODE.md` and records its ID/status in `TASK-QUEUE.md`.
2. OpenCode reads this folder before starting MyToolX work. It executes only the latest task whose status is READY.
3. OpenCode writes actual commands, outcomes, evidence, changed paths, commit IDs, and blockers to `OPENCODE-TO-CHATGPT.md`. It then marks the task COMPLETE, BLOCKED, or NEEDS-APPROVAL in `TASK-QUEUE.md`.
4. ChatGPT reads the report and decides the next task. OpenCode must not assume that a report authorizes the next change.
5. Keep reports factual. Distinguish completed, attempted, failed, and unverified work.

## Important limitation
GitHub is shared storage, not a live message bus. ChatGPT can read/write these GitHub files when this branch is available. A local OpenCode process must be running and able to sync/read this branch before it can act. This folder alone cannot wake OpenCode, run it continuously, or deliver its local output into a ChatGPT conversation automatically. A persistent unattended agent would require a separately configured and secured runner/service, which has not been created or authorized.

## Safety rules
- Never merge this workspace branch into `safe-maintenance-audit` or `main` without explicit approval.
- Never deploy, publish, push to production branches, merge PRs, delete branches, or alter account/security settings without explicit approval.
- Preserve existing UI, design, and app/game logic unless a verified defect requires a change.
- Before editing a file, fetch its latest content and blob SHA.
- Use small, reviewable changes and run relevant validation.
- Do not store passwords, API keys, tokens, cookies, private account data, or secrets here.
- Do not copy entire private conversations verbatim. Record only task-relevant summaries, decisions, and evidence.
- If a task is ambiguous, destructive, security-sensitive, or outside its stated scope, stop and report the question.
