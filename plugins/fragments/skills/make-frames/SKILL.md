---
name: make-frames
description: Draw real-component UI frames on the project's kit and tokens — capture Today once and fan out directions with slot edits — then hand the pick to frame_use.
---

Frames are real JSX/HTML mocks rendered on project components and tokens outside the project (`~/.fragments/frames/`). Tool schemas hold parameters; this skill holds order and rules.

## The round

No `frames_start` tool means no canvas host—skip step 1 and pass `ask` (plus `route`/`theme`) to your first `frame`, then reuse its returned `set`.

1. `frames_start { ask, project }` when available: request the canvas immediately. In chats with an in-app browser, add `preview: true`. Open the returned local `watch` in a visible in-app tab before project discovery and reuse it through the round. Pass the `set` to every draw. An opener alone does not confirm the panel appeared.
2. `design_system { project }` (pass `query` for specific components, token kinds, or icons). For one Expo Router screen, use `query: "expo screens"` and repeat with a listed `file`. Check route and component digests.
3. Draw: `frame_from_page` first if the page/part exists (`url` for a served page, `screen: "stage"` for the app page inside Fragments, `screen: "window"` for Fragments' own active window chrome, or `jsx` for an auth-gated component). Inspect parts once (`frame_list { set, id, parts: true }`) when needed, then fan out 2–3 directions in one `frame` call using `from` + `edits` (`{ selector | part, jsx, mode? }` with real project components — `mode` defaults to `"replace"`, or `"append"` / `"prepend"` — plus surgical `text`/`style`/`hide`/`attr`). Use `frame_stream` for a new direction from scratch when a canvas, live viewer or watch link can show progress. In a terminal without a viewer, draw with one `frame` call, even if streaming is available. Begin live drawing with set, name, kind and known size. In chats with an in-app browser, include `preview: true` on begin. If it returns an HTTP `watch` on 127.0.0.1, reuse its tab if open or open it in a visible in-app browser tab before drawing and keep the tab open. This read-only canvas lasts up to 15 minutes. If you cannot open it or receive a file link, show the link before drawing. Never claim live display from the opener alone. Append one visible `data-name` part as you write it (seq 1, 2, …), starting with the first useful content. For rapid HTML updates after the first picture, optional `defer: true` acknowledges input while drawing catches up. Pending updates can combine. Wait for a normal append when you need to see an individual step. Finish once. If unsure it finished, inspect `frame_list` before writing again. Without streaming use one `frame` call. Keep copies and states in `frame`. Pass `pictures: "medium"` on desktop `frame`/`frame_edit`/`frame_from_page` calls.
   For an existing Expo Router app, use design_system query "expo flow". Read shared components and omissions. Send each expo string unchanged on finish of an empty JSX stream begun with the target phone size, or pass name and expo per frame in a batch. For two states on one route, inspect variants and use variant.expo on the second frame with its state name. Refresh stale references. These editable snapshots simulate state. Verify native behaviour on a device.
4. Fix in place with `frame_edit` (`all: true` for repeats; `frame_see { set, id, judge: true, all: true }` for all verdict rows) per `Next:` until no frame is missed. For shared replacements use `edit.also` with revisioned targets and a unique `edit.operationId`. To change only the same named Expo instance on each target, include its name in `edit.component`. Check original instance file and export with frame_list first. Leave intentional overrides out of the group. This edits snapshots and leaves the project alone. Recover a lost reply by repeating the exact request with the same key. To undo the group, pass `undo.groupId` equal to that key and a new `undo.operationId`. To redo, use the completed undo key as groupId with another fresh key and `redo: true`. Inspect interrupted targets before continuing.
   To see a proposed find/replace without saving it, send `frame_edit` with `edit.preview` set to the frame ID to draw. Pass `edit.id`, `rev`, `edits` and optionally up to three `also` targets with revisions. For a shared Expo component, pass the same `component` and `also` as the final edit so sibling text stays untouched. Omit operationId, undo and `pictures: "none"`. Only the selected frame is pictured. The preview checks substitutions on the others. It grants no approval. To apply a requested change, check current revisions and make an ordinary edit without preview.
5. Ask the person which to build, by frame names.
6. When they pick or ask to build one: `frame_use { set }`.

Each answer's `Next:` names the next call. Relay only `"Tell the person"` lines; show rows/pictures only when asked.

- Missing states: call `frame_states { set, id }` before `frame_use`.
- Note any open `look` row or `"not checked"` beside a frame when asking for a pick. Never present `unverified` as passed; cap retries at two. Never redraw while `checking`.
- Read canvas edits via the next message or `frame_list { set, since }`. If a chat pick is absent from `frame_list`, call `frames_pick { set, id }` before `frame_use`.
- To reopen an existing set, call `frames_show` once from the user chat when available. In a chat with an in-app browser, request `preview: true` and open or reuse its local read-only `watch` tab. If the tool is unavailable or neither view appears, use `frame_see { set, id }` for the saved picture. A display request alone does not confirm visibility.
- Offline handoff: `frame_page { set }` writes one self-contained HTML file (opens/sends nothing); report its path.
- No project yet: call `design_system` and `frame` without `project` (uses `~/.fragments/starter`; tell the person it is a starter). `frame_use` requires their project; `frame_export` exports HTML, PNG, JPEG, WebP or PDF.
- Long pages: pass full height up to `16000` (past 1600px / 1500px phone, `vh` clamps to 900/844px); inspect regions via `frame_see` and scroll via `play: [{ "scroll": "prices" }]`. Mark embedded product scenes with `data-scene`.
- External/Figma references: `frame_from_page { url, reference: true }` or `frame_from_figma { fig }` (local `.fig` path; `list: true` first; host dialog approves paths outside project). References are unjudged/unpickable—draw yours beside them.

### Reuse across frames

Read `frame_list {set,components:true}` for shared React functions, fields and use offsets. Use `frame_edit {set,edit:{id,rev,instance}}`. Example `instance`: `{action:"create",at:123,name:"Ticket"}` extracts the JSX tag at that source offset. Or `define` with `jsx` (one named function returning one root, inline destructured typed props, React.ReactNode slots). `place` takes `component` id. `set` takes the instance's current `at`, plus `props`, `slots` (JSX or null), or `style` (optional named `layer`). `reset` clears local styles. `detach` keeps a private copy. Only when asked to change all, `update` with `component`, `expected` definition revision and edited `jsx`, or `promote` a placement's style by `at`. Refresh positions and frame revisions after writes. Inspect the result and preserve supplied content and local exceptions. Keep the returned groupId for Undo.

## Subagents

Users cannot see a subagent's canvas. Draw into the parent's `set` and never call `frames_show`; if you started a set, put its `frames_show` call first in your report for the parent chat.

## Drawing rules

- **Start from the real thing.** Capture existing pages with `frame_from_page`. Capture Today once, then fan out directions in one frame call using from + edits ({ selector/part, jsx } with real components); draw from scratch only for a new page, using real project components.
- **No fake HTML mockups:** never draw raw `<div>`/`<button>` facsimiles or bulk raw-HTML replacements when the project has real components (`mocked-without-components` and `raw-html-replacement` fail as `missed`).
- **Token edits on captures:** set CSS custom properties inline on the root/theme element via `{ selector: "html", style: "--accent: #0a7" }`.
- **Directions (2–4):** capture Today, then draw each in step 3. Pass `route` + `fresh: true` for new pages. `take` only for what a frame cannot show (see `take`) — if a screen depends on live hooks, stores, routing, or coupled shell state that fails to mount cleanly after one attempt, stop mocking and route to `take`.
- **Scope & naming:** if ambiguous (e.g. "top bar"), draw it alone plus `"In place"`. Name `data-name` in user words (`"button"`, not `"cta"`).
- **Static picture:** hooks are out of scope—pass static values and `onChange={() => {}}`, or wrap shared providers in `frames.setup.tsx`. For app-only components or live app state, route to `take` rather than mocking with plain HTML tags. Use `to="Paid"` for Cmd/Ctrl-click navigation and `{ "to": "Paid" }` in `play`. Place overlays from `frame_see` boxes, never by eye.

## Pages needing the running app

If a URL fails behind sign-in/shell, capture via `jsx` with plain props (`frame_list { choices }`) wrapped in needed providers, `screen: "stage"` for the project page inside Fragments, or `screen: "window"` for Fragments' active window chrome (scoped to this project, never moving the window). On `"Picture only; no frame"`, draw on real project components beside a `see` shot or route to `take`. Never drive the Fragments app yourself.

## Judge & limits

The judge checks token scale, contrast, accessible names, keyboard support, single primary action, legibility (>=10px, enabled controls looking enabled), single-line controls, rhythm/alignment, plain labels, and real content (skeletons belong in `state: "loading"`). Every error names its fix (no browser -> install Chrome/Edge/Brave/Chromium).

If `frame` tools are absent in this session, say so in one line and stop (they load in local MCP hosts: Claude Code, Codex, Cursor, Antigravity). Never draw mocks another way and call them frames.
