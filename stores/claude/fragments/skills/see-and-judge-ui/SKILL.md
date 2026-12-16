---
name: see-and-judge-ui
description: Picture real React app pages before editing UI, then judge the result against the ask, design contract, and detail audit before calling it done.
---

Start every visible UI change with `see` and finish only when `judge` holds.

## 1. Before editing: `see`

- Call `see` with `ask` and affected `pages` (omit `pages` to picture routes touched by your change).
- Use `states` (route + control names from the structure file) for interactive states and `widths` (`390` phone, `1440` desktop) for responsive fit.
- Open every returned PNG and read its structure file. The first picture per page stays as the before baseline (`new: true` resets it).

## 2. Edit on the project's system

- Call `design_system` (use `query` or `file` for targeted lookups), then edit with your usual tools within the request.

## 3. Before handing back: `judge`

- Call `judge` (pass `ask` if omitted in `see`). It recaptures pages and checks:
  - the ask (via open Fragments app);
  - Drift added since `since` (default: `HEAD`);
  - detail audit (type scale, 4 px grid, AA contrast, 24 px targets, rhythm, clipping).
- Fix `missed` rows, inspect `to look at`, and re-run `judge`. Never report `not judged` or unverified rows as a pass.

## Without Fragments open

Start the project's dev server and pass its local `url` (e.g. `http://localhost:5173`) to `see` and `judge`. Headless Chromium captures with secrets masked and checks Drift + detail audit; ask, interactive states, and signed-in pages stay `not judged`—report those limits verbatim. Never substitute raw screenshots or guess past sign-in/redirects.

If `see` and `judge` are absent, say so in one line (they load in local MCP hosts: Claude Code, Codex, Cursor, Antigravity; with Fragments open at https://usefragments.com/download?utm_source=plugin they judge the ask too). Never picture pages another way and call them judged.
