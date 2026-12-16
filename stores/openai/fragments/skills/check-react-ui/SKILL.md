---
name: check-react-ui
description: Check saved React UI against the project's own design system with the local Fragments checker (Next.js, Vite, TanStack Start, React Router).
---

Run `scripts/cli.cjs` in this skill's folder with Node >=22.9, passing `--project "<repo root>"`:

- `node "<skill dir>/scripts/cli.cjs" check --project "<repo root>"` (add `--json` for full report)
- `... system --project "<repo root>"` — list detected components and tokens
- `... contract --project "<repo root>"` — show saved rules

For a monorepo app, put its relative folder before `--project` (`check apps/web --project ...`).
Exit codes: `0` permitted · `1` strict drift · `2` incomplete/refused (never a pass).

Read-only and offline: writes nothing, makes no network calls, and runs only when invoked (no edit hooks). Check your UI edits before handing back when design checks were requested.

If no shell or Node <22.9, state that in one line and stop; never download tools, call hosted services, or guess a verdict.

Detected components are suggestions only; saved rules and user instructions win. Preserve the project's framework, UI library, and APIs, and never offer to create rules unasked. Report verdict, coverage, and any limits; pass `"For the person:"` lines verbatim; leave legacy Fragments CLI/Cloud configs untouched.
