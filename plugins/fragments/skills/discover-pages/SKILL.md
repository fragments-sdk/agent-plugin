---
name: discover-pages
description: Find one real example per missing dynamic route pattern for Fragments Canvas from project source and runtime evidence, without editing the app or fabricating data.
---

Find one concrete real example per missing dynamic route pattern without editing source or fabricating data. One example represents each pattern; other records must not add boards.

## Inside Fragments (`page_coverage` and `page_example` available)

1. Call `page_coverage` first and keep its `scope` unchanged. Investigate only eligible patterns (include previously explained gaps only if asked). Preserve healthy examples.
2. Cap at one pass: <=20 patterns, <=40 tool calls, <=5 minutes. Batch source reads and stop once no supported example remains.
3. Do not reload this skill inside Fragments. Call `pages { picture: false }` for known routes/files/links, trace routers/loaders/fixtures via project-relative `read_file`, and use `look` with a real `path` and source-verified `steps`. Built-in tools suffice; do not request shell/browser permissions.
4. Prefer visited routes or real links exposed by the running app. Inspect button handlers before clicking; accept fixtures only when served live. Never guess IDs, borrow unrelated resource IDs, fabricate payloads, enumerate APIs, or read auth storage.
5. Call `page_example` once per resolved pattern with `scope`, `family`, and concrete `route` (queued capture != pictured). Let Fragments resolve related patterns.
6. For unresolved eligible patterns, call `page_example` with `unavailable: { reason, detail }` (`detail` <=300 chars naming the unmet prerequisite):
   - Source alone may establish `invitation` or `special-context` (state none observed in this pass).
   - `sign-in`, `empty-data`, and `not-found` require runtime evidence. Leave inconclusive or unvisited patterns eligible; never mark unexplored patterns unavailable on budget exhaustion.
7. Re-read `page_coverage` at the end and report pictured, queued, failed, and unresolved results plus prerequisites.

## Standalone plugin (no `page_coverage` / `page_example`)

Call `page_map` first to read routes from source and flag patterns needing examples. Trace only those routes read-only; report source-verified candidates and prerequisites, stating plainly they were not registered or pictured.

## Boundaries

- Never edit files/config, create records, submit forms, alter access, or print tokens/credentials. Leave sign-in to the person.
- If no plugin tools exist in this session, state that in one line (they load in local MCP hosts: Claude Code, Codex, Cursor, Antigravity; `page_map` needs only the plugin, `page_coverage`/`page_example` need Fragments).
