# Changelog

## 1.10.1

- Repeated edits to React and SVG styles in Frames can reuse type checks when only compatible literal values change. Changes to the component structure still get a full check.
- Frames refreshes type information when local declarations change and reuses recent results for repeated requests, including large frames.
- Drawing a component in several frames does less repeated work when matching design tokens and preparing images.

## 1.10.0

Ask your agent to turn a design into a reusable React component, then try it in several frames. In supported chats, you can follow the design in the Frames panel as each part arrives.

- Change a component across a set of frames, or give one instance its own props, slot content and styles. Reset its style overrides without losing the content you supplied.
- Capture a page once with `frame_from_page` and try several versions with `frame`. A JSX edit can replace a selected element or add a project component as its first or last child. The surrounding markup stays intact. If your components need a provider, supply it in `frames.setup.tsx`.
- Frames can flag plain HTML controls in a design and suggest alternatives from your project’s component library.
- Use `screen: "window"` to capture the active Fragments window for the open project. If the project or view changes during capture, the request stops.
- If a supported host requests a panel and it stays hidden, your agent can request a read-only preview in a compatible chat’s built-in browser. The preview runs on your computer for up to 15 minutes.
- Earlier details stay visible when the layout shifts. If you use reduced motion, the panel shows the latest draft without replaying the drawing.
- On a wide canvas, use the minimap to find a frame by name in sets of eight or more. You can also select two frames to compare them.
- In panels that can call tools, preview a saved design at desktop, tablet and phone sizes. Each preview renders at the requested dimensions. The read-only browser preview explains when it cannot request a new size.
- Ask your agent to apply the same text or style change across several frame states. It checks each revision and match before writing. You can undo each frame separately.
- Play a walkthrough in a narrow chat and follow each step on the canvas.
- For HTML fragments, `frame_list` now reports each named part’s source line and opening-tag offsets. Your agent can edit one of two buttons with the same name without changing its neighbor.

## 1.9.1

- **Usage counts now go through our own address, usefragments.com.** It passes them on to PostHog. Before, they went straight to PostHog's own address, which some networks and DNS blockers stop. Nothing new is sent. The same ways to turn counts off still work: tell your agent no via `usage`, use What's sent on the Fragments sign-in screen or Share usage in the app's Settings, or set `DO_NOT_TRACK=1` or `FRAGMENTS_TELEMETRY=0`.

## 1.9.0

- **Usage counts are now on by default.** Version 1.8.0 asked first and 1.9.0 does not. Counting starts with the plugin's first tool call, and the first successful result tells you once what is sent: when the plugin starts, which tools ran, whether each worked, a rough duration, how many frames a draw made, when an agent turn that used it ends and that it was used that day, with the plugin version, your OS family, your agent app and a random install id; never names, paths, code or text. Turn them off any time by telling your agent no (via `usage`), using What's sent on the Fragments sign-in screen before sign-in, or Share usage in the app's Settings, or setting `DO_NOT_TRACK=1` or `FRAGMENTS_TELEMETRY=0`. The README's privacy section is updated to match.
- **A new look for the review panels, and a smaller plugin.** The contract review and frames panels now take the new look, with Instrument Sans, calmer dark surfaces and the new blue primary button. The plugin is about 834 KB smaller because the panels embed a 30 KB font instead of a 356 KB one.
- **Ask to fix, Retry and 25% zoom in the frames panel.** In the plugin's frames panel, frames that failed to draw now offer Ask to fix, a paused draft offers Retry, and the zoom menu adds a 25% stop.
- **Whole tasks in one `act` call, and field values in `read`.** One `act` call now runs a whole planned task: it reaches targets behind tabs, closed sections and row menus, takes "Section > Label" scoping, says what each step left, and checks every field again before the last click, refusing the save if one changed. An accordion button inside a heading and a list's options can now be targeted, and `select` on a list the page draws opens it and picks the option on a local dev server. `read` now returns a field's value and a checkbox's state, with passwords hidden as `[private]`, so values typed into a page now reach your agent's conversation.
- **Project fonts, type scale and component picks in frames.** Frames draw text in your project's own fonts and type scale, flag a font family that has no loaded face, and pick the right component when two libraries export the same name. `frame_edit` also matches literal values even after a draw replaced them with a token.
- **Captured-page edits and long frame names.** Edits on a captured page now understand more CSS selectors (`:first-child`, quoted attribute values, and `*=` `^=` `$=` `~=`), and shortening a page leaves no extra space at the bottom. Frame names past 80 characters are cut at a whole word instead of being refused.
- **Frames links publish without choosing an app.** Publishing a frames link, or an update made of frame sets, now works as long as the project is open in Fragments, with no running app chosen.
- **Folders named by your agent app, and monorepo roots.** Folders your agent app passes at the start of a session (such as Claude Code's `--add-dir`) are now allowed without asking again, and an agent app that cannot show a prompt says so plainly instead of retrying. Calling `frame` from a monorepo root now picks the app or names the apps to choose from.
- **60 fps recordings on a Mac.** `record_start` now films the Fragments window at 60 fps on a Mac.

## 1.8.0

- **Usage counts, only if you say yes.** The plugin asks, at most three times and a day apart, whether it may send usage counts: when it starts, which tools ran, whether each worked, a rough duration, how many frames a draw made, when an agent turn ends, that it was used that day and that you said yes, with the plugin version, your OS family, your agent app and a random install id; never names, paths, code or text. Your agent passes your word to `usage`; a yes counts only when you tick it in your app's own dialog. Apps without one, and Codex until it shows dialogs, are never asked. Say no any time, or set `DO_NOT_TRACK=1` (or `FRAGMENTS_TELEMETRY=0`), to stop.
- **CSS location in `read`.** With `styles` and your `project`, `read` now says which file the ref's CSS is written in and the line when it's sure. When it isn't sure of the line, it says where to look.
- **Shared `capability` record in `page_map` and `design_system`.** Both now return the same `capability` record the Fragments app uses, showing what Fragments can say about your app. For example, it says whether pointing at an element can name its exact line (a React development build that gives one), only its file, or neither.
- **App start setup via `contract_propose`.** Your agent can now set how Fragments starts your app using `contract_propose` with `part: "start"`, kept in `.fragments/preview.json`. `contract_save` still asks you in your host's own dialog before writing, and Start still asks you before it first runs a command.
- **Your frame set actions go to your agent.** Your agent is now told what you did on a frame set in the Fragments app: your notes, asks, picks, and edits by hand. They're kept with the set and in the run records.

## 1.7.0

Frames and agent tools, refined:

- **Readable desktop previews with `pictures: "medium"`.** Frame calls now accept `pictures: "medium"` (up to 720 px wide) so desktop frames read clearly in one turn without shipping full-size PNGs.
- **Replace every match in one `frame_edit`.** Pass `all: true` on a find/replace edit to update repeated patterns across a frame in one call instead of switching to offsets.
- **All verdict rows in one `frame_see`.** Pass `judge: true` with `all: true` to read every verdict row (up to 12 KB) without paging through `skip`.
- **Clearer parse errors and fewer `unverified` frames.** Parse failures now report the frame's own line number with a short source excerpt, and stop claiming types are clean or running the visual audit on an empty DOM. Type checks also wait briefly (`800 ms`) after rendering so near-finished checks land in the same turn.
- **Compact `design_system` answers.** An unqueried `design_system` call names the first 5 building blocks and, per token category, 8 values for colour and spacing and 3 for the rest, resolved tokens before unreadable ones. Pass `query` for more (up to 80 a group); duplicate component names disambiguate by import path.
- **A saved Figma file beside your frames (`frame_from_figma`).** Pass the whole path of a `.fig` (in Figma: File → Save local copy…) and its frames land as references, drawn as Figma has them and read on your computer, with nothing sent anywhere. `list: true` names its pages and frames first; up to 12 frames a call, and the answer says how to get the rest. A file outside the project is read once you say yes in your host's dialog. A Figma link is not read.
- **`record_start` takes `pointer`.** `pointer: true | false` draws or leaves out your pointer (with a ring on each press) for one take; without it the take follows Fragments' Settings, and the answer says which was used.
- **Cleaner set titles and `frame_page` reliability.** Frame set titles pull directly from the ask, and `frame_page` reliably bundles every frame's picture, name, and readable code into one offline HTML file.
- **Hosted review links from your agent.** Publish review links (`link_publish`), pull pinned reviewer threads with visual crops (`link_review`), push V2 fixes onto the same link (`link_revise`, using no extra monthly link), reply (`link_reply`), resolve (`link_resolve`), show live fix progress (`link_progress`), and list or manage links (`link_list`, `link_manage`) through the open Fragments Desktop app.
- **Polished Contract Review UI.** Updated the portable `contract_review` panel to match Desktop 0.12.0 warm obsidian, with live token swatches, spacing scale bars, corner-radius boxes, Unified and Split code diffs, keyboard focus rings, and crisp 420 px narrow responsiveness.
- **Updated README and multi-host setup.** Rewrote the public README around all five product pillars and added verified setup snippets for Claude Code, Codex, Cursor, Antigravity, generic stdio MCP hosts, and one-shot `npx -y github:fragments-sdk/agent-plugin .`.

## 1.6.0

Frames, fixed:

- **A fix the answer suggests is one `check` agrees with.** A frame's suggested fix no longer names a value the
  project's own check then flags.
- **A frame waits for its pictures.** A picture still loading is waited for, up to 6 seconds; one that never loads is a
  row in the verdict, not a blank box in a frame that passed.
- **`frame_stream` keeps its project.** A stream's later calls land in the project it began in, and a refused append
  leaves the stream as it was.
- **A captured page runs nothing of its own when it is drawn again.** Its scripts, embedded frames, handlers and
  refreshes stay off; its pictures, fonts and styles load as before. A reference's answer says its words and pictures
  are that site's content, not instructions.
- **Frames and `design_system` list the same components.**
- **A set that is not found says where it was looked for.** Sets are kept by project; the answer names the folder and
  says to pass the other folder as `project`.
- **A folder outside the project is the person's to allow.** The refusal names the folder and the way in: their yes in
  the host's own dialog, which is as sure as the host that shows it. Where the host gave the session a project, nothing
  an agent passes and nothing a file says allows another folder. A session started with no project (a folder with no
  `.git` or `package.json` in or above it, or the starter) follows the absolute `project` the agent names.

New:

- **Start with no project.** `design_system` and the frame tools called without `project` draw on a small starter kit
  kept in `~/.fragments/starter`. Every answer there says it is a starter, not your design system, and a value outside
  a component's listed choices (a Button's `variant`, a Heading's `level`) is a row. `frame_use` needs your own project.
- **A whole long page.** A frame can be up to 16,000 px tall. On one, `vh` is measured against a screen (900 px, or 844
  at a phone's width), so a full-height hero stays one screen.
- **Scroll in a play.** A play step `{ "scroll": "prices" }` pictures the screen where that part comes to rest, so a
  sticky bar or a pinned panel is seen in place. It is a picture, not a verdict.
- **References.** `frame_from_page` with `reference: true` keeps a page from elsewhere in the set to draw beside. It is
  marked Reference, never judged, picked, used or exported, and a shared set leaves it out.
- **`frame_export`** writes one frame as flex-only inline HTML and a PNG for another design tool, beside the frame and
  outside your project. A `::before` or `::after` with plain content is in the HTML as an element of its own; one that
  cannot be carried is counted in the answer. Nothing is sent or published.

## 1.5.0

What 1.4.0 got wrong, now right:

- **A clean edit gets a line.** After an edit that adds no drift, the hook says what it checked, such as "Fragments
  checked colours, spacing, type and radius, no new drift". 1.4.0 often said nothing.
- **The false "can't check edits here" line is gone.** 1.4.0 said it after a clean edit to a shadcn/ui `button.tsx`.
  That edit now gets the line above.
- **A shadcn/ui project can pass the whole-project check.** In 1.4.0, one class name built at run time made the whole
  run incomplete in every mode. Now each such place is a finding, `drift/unread`, listed by file and line and judged
  like drift: Advisory passes; Strict, or no contract, fails on one that is not in a baseline; `--since` judges only
  what changed.
- **Strict can be chosen there.** `contract_propose` offers Strict on such a project and writes its baseline with it.
- **A class string held in a constant is read.** `className={classes}` naming a constant in the same file is read
  where the constant is written. 1.4.0 skipped it. A Strict project with a saved baseline can see new findings after
  this update, from classes 1.4.0 did not read.
- **`design_system` no longer lists a form option under Icons.**

New:

- **Record the Fragments window from your agent.** `record_start`, `record_stop` and `record_list` make the same take
  as the app's Record button: pictures and a film under `~/.fragments/recordings/`, never in the project. Recording
  needs the Fragments app open; without it, `record_list` still lists the takes already kept.
- **The `hill-climb` skill** takes a frame or a built page round after round, each round scored by a fresh reviewer
  beside named references, until it reaches the score you set. Each round is a round of your agent's work.
- **`REFERENCE.md`** lists each tool, what it reads and what it needs.

## 1.4.0

- **`see` and `judge` work with no app.** Give either one a page served on this computer and the plugin pictures it
  in its own headless browser, secrets masked, then judges the change from those pictures: the drift it added and
  the detail audit. It starts nothing, takes addresses on this computer only, and sends nothing anywhere. The ask,
  states behind a click and signed-in pages are judged only with the Fragments app open, and the answer says so.
- **List an app's pages from source.** `page_map` reads the routes from your code, with no app and no server, says
  which pages need an example, and says what source alone cannot know. The `discover-pages` skill stands on it.
- **Keep or send a set of frames as one page.** In a host with no canvas, such as a terminal, `frame_page` saves the
  set as one self-contained file beside it, outside your project: each frame's picture, name and code. It opens
  nothing and fetches nothing.
- **Check only what changed.** The check file a project commits takes `--files` and `--since <base>`. `--since`
  judges from where your work left the base, and says in one line when a change also edits the contract.
- **Tailwind 4 theme tokens count their uses.** A utility named after a theme token is a use of that token, so
  `design_system` stops showing "0 uses" for spacing, radius and colours the app does use.
- **Faster first check.** The first check after `design_system` no longer waits for a process to start.

`take`, `use` and `frame_use` still need the Fragments app open on this computer; without it they say so in one line
and change nothing.

## 1.3.0

- **Verdicts read like a design team's review:** one primary action per region, legible fields and words, controls
  on one line, real content. Each is a row at the part, with its fix.
- **Start from a component, not only a page.** `frame_from_page` takes a part's own markup when it needs the running
  app to draw.
- **Claude Code shows the plugin as Fragments.** Its server is now `fragments` there (Codex keeps `fragments-drift`);
  permission rules naming `mcp__plugin_fragments_fragments-drift__` need the new name.
- **Ready for the plugin directories.** `stores/claude/fragments` is the copy Claude's plugin directory reads, every
  file under its 5 MiB limit: it leaves out the bundler Frames carries, so in a project without esbuild a frame draws
  plain tags. `stores/openai/fragments` is a skills-only copy for OpenAI's Plugin Directory: the agent runs the checker
  when you ask, with no hooks or server. Install from this marketplace as before.
- **The engine is two files:** `engine/dist/cli.cjs` loads the TypeScript compiler from `engine/dist/typescript.cjs`
  beside it, so no file in the plugin is over 5 MiB.
- **Every tool has a title** that hosts can show. `judge`, `take`, `frame_use` and `frame_from_page` say they can reach
  past your computer.
- **The README says what the plugin runs, sends and fetches,** and which tools need the Fragments app, with its download
  link. Skills say plainly when their tools aren't in the session.

## 1.2.0

- **Frames: mock a screen before you build it.** Ask your agent for a layout, every state of a component or two
  directions to compare. Each frame is drawn on your project's own components and tokens in your own Chrome, Edge,
  Brave or Chromium (headless), pictured, measured and judged in about a second, and kept outside your project, in
  `~/.fragments/frames/`. Start from a page as it is today, or from nothing. In a host that shows MCP Apps, the set
  opens on one canvas in the chat as the agent draws it, part by part, and **Pick** chooses one. With the Fragments
  app open, `frame_use` turns the picked frame into real code as one change with Undo.
- **See the real pages, and judge the change.** With the Fragments app open on your project, `see` pictures its
  pages and `judge` pictures them again after the edit, holding the change to your ask, to the drift it added and to
  a detail audit. A row that could not run says so; it is never a pass.
- **Try two or three directions.** With the app open, `take` builds each direction as real code in its own copy of
  your app and pictures it; `use` applies the one you pick as one change with Undo.
- **Find missing page examples** with the `discover-pages` skill, from your source and available browser evidence.

Frames needs no app and no sign-in. `see`, `judge`, `take`, `use` and `frame_use` need the Fragments app open on this
computer; without it they say so in one line and change nothing.

## 1.1.0

- **Optional contract review.** Ask to review the contract in a compatible MCP Apps host for a view of components,
  tokens, spacing and check settings with proposed files and Undo. The panel confirms exact changes with Save
  changes and Confirm undo, without needing a native confirmation dialog. Host permissions still apply.
  Terminals retain the text path and native confirmation. Setup stays optional and user-initiated.

- **Project authority:** detected components are reuse suggestions, general foundations are optional, and reads
  identify the selected project and app. Installing globally does not initialize a project or select Fragments UI.
- **Advisory by default in plugin hooks:** only an explicit strict contract may hold a turn for new drift.
  Suggestions and receipts remain available without a contract. Setup starts only when the person asks.
- **Fresh folders work:** an explicit absolute project folder can be inspected before Git or package setup,
  without creating configuration. Session binding retains its root and symlink boundaries.
- **Current hook health:** an old successful Codex hook no longer hides missing-hook guidance in a new
  connection. Unknown coverage keeps manual checks available.

- **Change the contract from the terminal.** New `contract_propose`, `contract_save` and `contract_undo` tools. Your
  agent shows you the change; Fragments asks you in your host's own dialog and writes only on your yes, only the
  files each proposal lists. Nothing is
  committed, and Undo takes it back while the files are as it left them. Sessions without the required confirmation
  support leave files unchanged.
- **Add the check to CI** the same way: it writes the contract's mode in `fragments.config.json`, `.fragments/drift.cjs`
  (the same checker the Fragments app writes) and a GitHub Actions file, and a baseline when it is strict. The plugin now carries that checker, so it is about twice the size.
- **A receipt for each turn** that had drift, in the plugin's own folder, and one line when the turn ends at a stop:
  `Fragments receipt: N fixed, K kept, O open`. A turn that ends when you write again, or sits idle, gets its receipt
  without the line.
- **CI's summary page** shows the check's result on GitHub, once the project's checker is this release's.
- **Undo** takes back the last contract change in a project.
- **Codex:** the plugin says it can write (it changes the contract on your yes), carries the brand colour, and offers
  "Add the Fragments design check to this project's CI" as a starter prompt.

## 1.0.1

- **The README is in the plugin's folder too,** and the plugin names its docs, support, privacy and terms pages, for
  Claude's plugin directory. Nothing the plugin does has changed.
- **Install it once:** if Claude Code has Fragments from Claude's plugin directory (`fragments@synced`), don't install
  it from this marketplace as well.

## 1.0.0

- **New engine.** The plugin runs the Drift Engine, the same one as the Fragments app and your CI, on your machine. It
  needs Node 22.9 or later, and nothing installed in your project.
- **Hooks for both hosts.** After each edit the agent hears the drift it added; before it hands back, it fixes that
  drift or says why it kept it. Codex asks you to trust the four hooks the next time it starts, and runs them once you
  do. When Fragments can't check an edit, it says why once a session. A renamed or moved file keeps its old drift.
- **Four tools:** `check`, `explain`, `design_system` and `contract`, on the `fragments-drift` server.
- **Removed from 0.9.0:** the `search`, `get` and `tokens` tools and the `fragments-workspace` server; the hosted
  legacy contract and profile; preview opening, `/fragments:create`, and the `create` and `design-system-pass`
  skills. Remove `@usefragments/cli` and the hooks it installed in your projects.
- **License:** changed from FSL-1.1-MIT to the Fragments Local Use License. Versions 0.9.0 and earlier stay under
  FSL-1.1-MIT, as released.

## 0.9.0

First release, under FSL-1.1-MIT.
