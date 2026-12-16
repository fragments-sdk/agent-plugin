---
name: check-react-ui
description: Check saved React UI against the project's own tokens, components, and contract (Next.js, Vite, TanStack Start, React Router). For rendered screenshots and visual audits, use see and judge.
---

## 1. Inspect before editing

- Call `contract` and `design_system` first. Unqueried `design_system` returns a compact summary; pass `query` (component, token kind like `spacing`/`colour`, or icon word) for full matches, or `file` to match local token spelling.
- Detected components are suggestions from project files, never a mandate to adopt Fragments UI. Keep the project's framework, UI library, and APIs; if no tokens or components exist, continue without inventing a system or installing a library.

## 2. Check edits and report honestly

- Only explicit `strict` rules hold a turn for new drift; `advisory` reports without blocking; `off` disables checks while keeping saved choices.
- Silent hooks or prior hook activity are never a pass. When checks are enabled and current hook output does not prove your edits were checked, call `check` on edited files (and user-changed files) before handing back.
- Report execution state, contract verdict, and coverage limits. `incomplete` is never a pass, `off` claims no compliance, and file-scoped checks are not whole-app CI.
- Pass lines starting `"For the person:"` verbatim.
- Pass finding `key` and `reportId` to `explain`; if stale, re-run `check` first.

## 3. Contract changes (user-requested only)

- Never offer or start contract setup unasked.
- When asked to review/edit the contract, call `contract_review` (panel in MCP Apps hosts, text in terminals). For approvals, spacing, or CI (`part: "check"`, `ci: true`), call `contract_propose` and show every file it writes.
- Panel hosts own confirmation via **Save changes** / **Confirm undo**; never call app-only tools or fabricate intents.
- Terminal hosts confirm `contract_save` (by digest) and `contract_undo` in the host dialog. If unavailable or declined, report the limit without switching writers or editing host settings. Saved rules apply immediately and never commit; re-read `contract_review` after save, undo, or uncertain outcomes.
- For rendered page captures and visual audits, use `see` and `judge` (`see-and-judge-ui`).

## 4. Limits and legacy configs

- Leave older Fragments CLI or legacy hosted configs untouched; report the named limit without replacing configs or switching frameworks.
- If `check`, `design_system`, and `contract` are missing, state that in one line and stop (they load in local MCP hosts: Claude Code, Codex, Cursor, Antigravity). Never download tools, call hosted services, or review by eye and call it a Fragments check.
