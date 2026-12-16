---
name: take-ui-directions
description: Build 2–4 real-code UI directions in isolated copies via the open Fragments app, picture each beside Today, and apply the chosen direction with Undo.
---

Use `take` when a UI change has multiple strong directions (2–4 directions, never 1). Edit directly for changes with one obvious answer.

Draw directions as frames first (`make-frames`: capture Today once with `frame_from_page`, then fan out directions in one `frame` call with `from` + `{ selector | part, jsx, mode? }` real-component slot edits — `mode`: `"replace"` default, `"append"`, or `"prepend"` — or `frame_stream` for a new page when a canvas is visible). Frames first; take is only for what a frame cannot show: data loaded or saved, a submit, routing or a flow across pages, a sign-in or live data, or a page frame_from_page answers "Picture only; no frame". Say why in one line when you take.

Go straight to `take` (2–4 live-code directions) when the exploration depends on live hooks, stores, routing, multi-step keyboard, focus, resize, or drag behaviour, coupled app-shell layout, or real project components that fail to mount cleanly in an isolated frame after one attempt. Never fall back to fake HTML mockups.

## Distinct axes

- Name each `axis` in 2–4 plain words (`"One clear choice"`, `"Dense table"`, `"Steps in a row"`). Pull axes apart so no two directions overlap.
- In `words`, state what changes and what stays fixed; pass the user's `ask` and target `page` if scoped.

## Run, inspect, apply

1. `take` returns `run`, letters (`A`, `B`, `C`), finish time, and `checkAgainSeconds` without touching the project. Pass `run` to `take_state` and `use`.
2. Wait `checkAgainSeconds` between `take_state` calls (never tight-poll).
3. Open every ready PNG whole and compare against Today and `ask` before ever calling `use`. Summarize each in one line, recommend one, and let the person pick.
4. Apply via `use { run, direction }` (one change with Undo; `use_undo { run }` reverts). If none fits, explain why and start a sharper take instead of hand-editing.

## Limits

Requires the Fragments app open on this project. If closed, relay the refusal and stop; never launch/drive the app or build directions yourself.

If `take` and `use` are absent, say so in one line (they load in local MCP hosts: Claude Code, Codex, Cursor, Antigravity, and require Fragments at https://usefragments.com/download?utm_source=plugin).
