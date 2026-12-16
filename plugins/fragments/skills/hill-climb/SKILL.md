---
name: hill-climb
description: Iteratively push a frame or page to a target score (default 9/10) using a fresh skeptical reviewer who scores against named references, ranks fixes, and sketches each round as a new frame.
---

Hill-climb on frames (`make-frames`) so each round sits beside the last and nothing edits the project until picked. The score is always the fresh reviewer's, never yours.

## Before round 1

1. Capture current context via `frame_from_page` (use `pictures: "medium"` on desktop frames).
2. Write a tight bar: the person's words, taste constraints, and project principles (`design_system { query: "principles" }`) plus targeted `design_system { query }` lookups. The person's word overrides every reference.
3. Name 3–5 best-in-class references (prefer any the person named).

## The reviewer

Spawn one fresh subagent (never a fork) with:
- the frame `.png` + `.see.png` from `frame_see`, surrounding captures, and frame source;
- the bar and named references;
- required output: score `/10`, one-line gap to 10, fixes ranked by point gain, a concrete sketch per fix (JSX/CSS/ASCII, never prose alone), and cuts.

Keep that same reviewer via follow-up messages across rounds so scores share one scale. Challenge any score jump without a visible change.

## Each round

1. Apply top fixes to a new copy (`frame { from }` or redraw), named by round (e.g. `"Sign in · round 3"`).
2. Clear judge rows before rescoring: `frame_see { set, id, judge: true, all: true }` and fix in place via `frame_edit` (`all: true` for repeats). Never treat `unverified` as clean; after two retries, label `"not checked"`.
3. Send new pictures and change list to the reviewer.
4. Stop at target score, round 5, or two rounds gaining `<0.5` points; state the remaining blocker in one line and ask the person.

Flag missing tokens/components/assets beside the frame instead of inventing one-offs.

## Content and motion

- **Real content only:** use real project copy, names, assets, and demo data; no grey blocks or placeholders.
- **Motion:** climb the still first, then a motion frame using project duration/easing tokens + `prefers-reduced-motion` still state; score a fixed-interval keyframe contact sheet.

## Finishing

Ask which round to build by name with final score, one-line gap to 10, reviewer model, and round count. Offer `frame_page { set }` for an offline file, or run `frame_use { set }` on their pick.
