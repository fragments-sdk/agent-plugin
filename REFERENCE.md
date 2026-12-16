# Fragments plugin reference

Everything the [README](README.md) leaves out: requirements, multi-host setup, each tool, the contract panel, what the plugin runs and keeps, updating, uninstalling, limits, and fixes.

## Requirements

- **Node 22.9 or newer.** Run `node --version`. macOS does not come with Node: get it from nodejs.org, or `brew install node`.
- **Host:** Claude Code, Codex, Cursor, Antigravity, or any stdio MCP host.
- **For frames and headless browser tools:** Chrome, Edge, Brave, or Chromium. Windows always has Edge.
- **Your project:** reads CSS, SCSS (including Modules), and class names in React projects. Tested on macOS and Windows.

## Install notes

The install commands are in the [README](README.md#install).

### Claude Code: the plugin directory copies

**Install it once.** If you turned Fragments on in Claude's plugin directory, Claude Code already has it as `fragments@synced`: do not install it here too. Keep one or the other, so only one Fragments answers.

The folders under `stores/` are the copies the plugin directories read, made by the same build: `stores/claude/fragments` for Claude's (it carries the bundler too: esbuild's own program on an Apple silicon Mac, its WebAssembly build elsewhere), and `stores/openai/fragments` for OpenAI's, a skills-only copy that checks when asked, with no hooks or server. Install from this marketplace with the commands in the README.

### Codex: trusting the hooks

The next time you open Codex after installing, it asks you to review the Fragments hooks: choose **Trust all and continue**. If you skip it, Codex runs without them and asks again next time; to trust them later, type `/hooks` and press `t`.

- If the current connection has not heard from the hooks, Fragments reports that uncertainty once, so your agent can check its edits manually.
- A hook heard in an earlier connection does not suppress this notice.
- An update that changes the hooks needs trusting again.
- Silence alone does not establish that an edit was checked.

### Cursor, Antigravity, and other stdio MCP hosts

Cursor has a packaged plugin manifest (`.cursor-plugin/plugin.json`), MCP config (`mcp/cursor.json`), and command hooks (`hooks/cursor.json` for `afterFileEdit` and `stop`). Copy `plugins/fragments` into `~/.cursor/plugins/local/fragments` and restart Cursor. Copy it, not a link: Cursor skips a link to a folder outside that one.

Cursor passes only the stop hook's answer to the agent. So in Cursor, drift reaches the agent when a strict contract holds its turn at the stop; the after-edit findings and the receipt line do not reach the agent or you, though the receipt file is still written. Without a strict contract, ask your agent to run `check` on edited files.

For Antigravity or any other stdio MCP host, clone `fragments-sdk/agent-plugin` once and launch through `assets/launch.cjs` using the SHA-256 receipt hash printed in the [README](README.md#install) (or `plugins/fragments/mcp/codex.json`):

```bash
node /path/to/agent-plugin/plugins/fragments/assets/launch.cjs --receipt-sha256 <sha256>
```

Running through `assets/launch.cjs` checks the plugin's SHA-256 receipt, turns on Node's compile cache, and wires carried esbuild, Sass, starter, and share-viewer assets for projects without their own bundler. These hosts run no Fragments hooks: ask your agent to run `check` on edited files.

### One-shot CLI check

Run the bundled project checker directly with nothing installed in your project:

```bash
npx -y github:fragments-sdk/agent-plugin .
```

Accepts `[app] [--json | --where] [--since <base>] [--files path...]`.

## Setup and your contract

Installing the plugin does not initialize a design system or choose Fragments UI. Detected components belong to your project's own inventory and are reuse suggestions. Saved rules remain visible, but plugin turns are held only when `fragments.config.json` explicitly sets `contract.mode` to `"strict"`. A missing mode is advisory for plugin hooks; the standalone check and CI keep their existing verdict semantics.

Contract setup is optional. The agent starts it only when you ask; a missing contract is not a reason to prompt you to create one. You can continue building with your current library or no library.

## What each part does

The tools that need the Fragments app (`take`, `take_state`, `use`, `use_undo`, the `link_*` tools, `record_start`, `record_stop`, and `selection`) are listed only while it is open, and your host is told when that changes. `frame_stream` is listed only where your host shows MCP Apps.

### Reading the system (`design_system`, `contract`)

- **`design_system`** lists your project's tokens, building blocks, icon sets, and closed prop choices so agents draw and edit from what already exists. Unqueried calls return a compact budget (up to 30 building blocks and 20 tokens per category, prioritizing resolved tokens). Pass `query` (a component name, token kind like `spacing` or `colour`, or icon word) for filtered full results, or `file` to match that file's token spelling. Duplicate component names are disambiguated by import path.
- **`contract`** reads the project's saved policy, mode, source rules, baseline, and CI status.

### After each edit, and before it hands back (`check`, `explain`)

- **After each edit**, the agent receives source locations for advisory findings, or detailed findings with your system's value under a strict contract. A completed comparison with no new drift gets a short confirmation.
- **Before it hands back**, the plugin reports new drift. Only an explicit strict contract may hold the turn for a repair or an explanation; unconfigured and advisory projects receive suggestions.
- **`check`** and **`explain`** run the same engine on demand, accepting `files` and `since` (a Git branch, tag, or commit).

### The receipt

When a turn ends with drift fixed, kept, or still open, you see one line, such as `Fragments receipt: 3 fixed, 1 kept, 0 open`, and the file with the details.

### Changing the contract from the terminal

Ask your agent to approve a token, set the components to build with, add the check to CI, or set how Fragments starts your app (`part: "start"`, kept in `.fragments/preview.json`; Start still asks you before it first runs a command). `contract_propose` shows you what would change. `contract_save` asks you in Claude Code's or Codex's own dialog, and writes only if you tick its box and accept. Nothing is committed, and `contract_undo` undoes the last save while its files are unchanged. The dialog covers what Fragments writes; your agent's own edits are your host's to ask about.

### The check in CI

In CI, the check writes the same lines to the run's summary page on GitHub, once the project's checker is this release's. CI runs the checker pinned in your project at `.fragments/drift.cjs`, added by the Fragments app or by your agent with your yes. It is the same file either way. Commit and push the GitHub Actions check file to run it on GitHub.

How the command-line check decides:

- With no contract chosen, it fails on any counted drift.
- Advisory lists drift and passes.
- Strict fails only on new drift.
- `--since <base>` judges only what the change added.
- A run that could not read everything is incomplete, and never a pass.

### Frames: mock a screen before you build it

Ask for a layout, every state of a component, or two directions to compare. The agent draws frames (`frame`, `frame_stream`, `frame_from_page`, `frame_from_figma`, `frame_edit`, `frame_see`, `frame_list`, `frame_states`, `frame_remove`) on your project's own components and tokens in your own Chrome, Edge, Brave, or Chromium (headless). It pictures, measures, and judges each, and keeps them outside your project in `~/.fragments/frames/`. Where your host shows MCP Apps, the set opens on a canvas in the chat (`frames_start`, `frames_show`, `frames_pick`) and **Use frame** hands the pick to your agent; frames you move or align there keep their places. With the Fragments app open, `frame_use` turns the picked frame into real code as one change with Undo; without it, `frame_use` hands the code to your agent to apply.

- **`pictures: "medium"`** returns up to 720 px wide previews, readable for desktop frames without full-size PNG weight (`small` is 320 px, `full` is full resolution, `none` is text only).
- **Fast real-component slot edits (`from` + `{ selector | part, jsx, mode? }`):** capture `Today` once with `frame_from_page`, then fan out directions in one `frame` call using `from` and `{ selector | part, jsx, mode? }` edits (`mode` defaults to `"replace"`, or `"append"` / `"prepend"` to insert inside without replacing). Each slot mounts a real project component subtree compiled and judged on your project's kit (with undo/redo and `frames.setup.tsx` provider wrapping) while keeping the captured page's surrounding DOM, CSS, and tokens intact.
- **Active-window capture (`screen: "window"`):** `frame_from_page` accepts `screen: "window"` to capture Fragments' own active window chrome for the open project as shown (never moving or switching the window), alongside `"stage"`, `"home"`, `"chat"`, `"canvas"`, `"browser"`, and `"chrome"`.
- **Real-component judge checks (`mocked-without-components`, `raw-html-replacement`):** in a componentized project, hand-mocking UI controls with raw HTML tags or bulk-replacing captured markup with raw HTML fails as `missed` (exempting starter kits, projects with fewer than 3 runnable components, degraded kits, `data-scene` illustrations, zero-control token specimens, untouched captures, Figma imports, references, and surgical `text`/`style`/`attr`/`hide` edits). For explorations needing live hooks, stores, routing, or coupled shell state, switch to `take`.
- **`frame_edit` with `all: true`** replaces every matching occurrence in one find/replace edit, without switching to byte offsets.
- **`frame_see` with `judge: true` and `all: true`** returns every verdict row in one call (up to 12 KB) instead of paging with `skip`.
- **`frame_page`** saves a set as one self-contained HTML file beside it, outside your project, to keep or send. Each frame carries its picture, name, and readable code. It opens nothing and fetches nothing.
- **No project yet:** `design_system` and the frame tools work when `project` is omitted, drawing on Fragments' starter kit (`Badge`, `Button`, `Card`, `Field`, `Heading`, `Stack`, `Text`) kept in `~/.fragments/starter`. Every answer says it is a starter, not your design system. `frame_use` needs your own project.
- **Whole long pages:** a frame can be up to 16,000 px tall. Past 1,600 px tall (1,500 px at a phone's width), `vh` is measured against one screen (900 px, or 844 px on a phone), so a full-height hero stays one screen. A play step `{ "scroll": "prices" }` pictures the screen where that part comes to rest (a picture, not a verdict).
- **References:** `frame_from_page` with `reference: true` captures a page from elsewhere to its full length and keeps it beside your frames. A reference is never judged against your system, picked, or used, and a shared set leaves it out.
- **Figma files:** `frame_from_figma` with the whole path of a `.fig` you saved (in Figma: File → Save local copy…) lands its frames as references, drawn as Figma has them and read on your computer, with nothing sent anywhere; a Figma link is not read. `list: true` names the file's pages and frames first, and a call brings up to 12. A file outside the project is read once you say yes in your host's dialog.
- **`frame_export`** writes 1 to 12 frames as self-contained flex-only inline HTML (no grid, margins, tables, style block, or classes), PNG, JPEG, WebP, or PDF (or one combined PDF of their pictures) beside the frames, outside your project, and copies them into a folder you name with `to`. AVIF and SVG are not made. Nothing is sent or published.

### Try two to four directions (`take`, `take_state`, `use`, `use_undo`)

With the Fragments app open, `take` builds each direction as real code in its own copy of your app and pictures it. `use` applies the one you pick as one change with Undo (`use_undo`). Without the app, each says so in one line.

### See the real pages, and judge the change (`see`, `judge`, `selection`)

With the Fragments app open on your project, `see` pictures its pages (at the widths and states you name) through the app. `judge` pictures them again after the edit and holds the change to your ask, to the drift it added, and to a detail audit: type scale, 4 px grid, contrast, target size, nothing cut short. A row that could not run says so; it is never a pass. `selection` reads the open page, the selected element's `file:line`, and the picked frame, with no picture.

**With no app at all,** start your dev server and pass its address (such as `http://localhost:5173`) to `see` and `judge`. The plugin pictures those pages in its own headless browser, secrets masked, and judges Drift and the detail audit from them. Addresses on this computer only; nothing is sent anywhere. The ask, states behind a click, and signed-in pages are not judged this way, and the answer says so.

### Headless browser (`open`, `read`, `act`, `set`, `save_test`)

Open, read, and drive pages in your local headless Chrome, Edge, Brave, or Chromium with no Fragments app required. `open` returns controls with refs (`e1`, `e2`), `read` inspects the page or a ref (with `styles` and your `project`, where the ref's CSS is written: each rule's file and line, or where to look when the line is not sure; a sure line is the matched rule that sets a plain colour, ground, font size or weight, not proof of every effect on what is drawn), `act` runs click/fill/select/press/upload/drag steps and reports console errors and failed requests, `set` sets viewport, theme, reduced motion, locale, timezone, clock, geolocation, or network throttling, and `save_test` writes the run as a Playwright test in your project. Passwords typed on localhost are masked in tool results.

- **Your signed-in Chrome (`target: "chrome"`):** `open`, `read`, `act`, and `set` accept `target` (`"auto"`, `"stage"` inside a Fragments turn, `"chrome"`, or `"headless"`). Pass `target: "chrome"` to attach to your own signed-in Chrome instead of headless Chromium once turned on in Fragments Settings › Agents › Browser & Chrome (off by default). External sites ask for per-site approval (in your host's dialog or allowlisted in Settings) and stay read-only unless allowlisted there; banking, email, and password managers are always blocked. Follow-up `read`, `act`, and `set` calls without a new URL stay on that attached Chrome tab until a call passes `target: "headless"` or `target: "stage"`.

### Hosted review links (`link_publish`, `link_revise`, `link_review`, `link_reply`, `link_resolve`, `link_progress`, `link_list`, `link_manage`)

With the Fragments app open, your agent can share a page, git diff, frame set, prototype direction, or structured update as a hosted review link (`link_publish`) that reviewers open in any browser with nothing installed. `link_review` reads reviewer comments, votes, answers, and pinned element crops back into your agent (pass `shareId` to read one link). `link_revise` pushes V2 onto the same link without spending another monthly link; it returns `not-found` if the open project does not hold that link rather than silently minting a second link, unless `newLinkIfMissing: true` is passed. `link_reply` and `link_resolve` answer and close threads, `link_progress` shows live fix status on the link, and `link_list` / `link_manage` inspect or revoke links. Free accounts get 3 new review links per calendar month; Pro has no limit. Reviewers never pay or sign in.

- **Change reviews (`link_publish` with `kind: "review"`).** One link of what changed since a date or a commit (`since`): each changed screen, component and style with its before and after, your `summary` (at most 5 lines), and per item a plain `title`, `change` and `means`, then what is still `open` and `next`. An item that names no page, component, token, `shot`, or paired `set` and `frame` has no picture: the link shows your words alone. To include a frame drawn with Frames on an item, pass both `set` and `frame` together; its picture is marked as drawn and carries no masking guarantee. Up to 30 items; a field over its limit, or with a web address, path or email, is refused by its name, never cut. Name a style by its real token name, never a `var()` reference. An app Fragments cannot picture (not a web page) can be shown with your own pictures (`shot`): nothing is published until the person ticks each one in Fragments, and the answer is one line, "Drafted: N pictures wait for the person in Fragments". While Fragments pictures the app as it was, the answer says "Preparing before pictures": call again with the same arguments in 30 seconds. The `send-a-review` skill says when to send one and what to write.
- **Sign-off (`ask`, `due` on `link_publish`, for `frames` and `review`).** `ask: "each"` asks reviewers to approve or ask for a change on each item; on a frame set, `ask: "pick"` asks them to pick one frame. `due` (`YYYY-MM-DD`) is the date to sign off by.
- **`link_review` with `only: "decisions"`.** The whole state (none for a review with one verdict on the whole or a pick, as in `link_list`), each reviewer (finished, and their verdict) and each item's state (approved, needs a change, not reviewed, changed since approval) with who decided it and the thread id. The decision lines leave out the note’s words. Up to ten people per item stay in their original order. On longer lists, the ten shown give priority to the people whose decisions explain the state. The answer counts the rest. States and counts include every decision. The answer without `only` leaves the decisions out.
- **`link_revise` on a change review.** Runs the review again as the next version of the same link: your words are kept by item key, Fragments' own words are read again, and an approval holds on every item that did not change. To change your words, call `link_publish` again with the same `since`.
- **`link_list`.** Each row says the link's kind, its state (in review, approved, changes asked) and its version, never its address.
- **An older Fragments app.** A change review answers "Update Fragments to publish change reviews, then try again." before any check of its words, and so does a `link_revise` that names `kind: "review"`. A frame set with `ask` or `due` answers "Update Fragments to ask for a decision on each frame, then try again." Nothing is sent.

### Built-in Record (`record_start`, `record_stop`, `record_list`)

With the Fragments app open, `record_start` and `record_stop` record the app window while you or your agent work, keeping pictures, `times.jsonl`, `marks.json`, and `film.mp4` under `~/.fragments/recordings/` (never in your project, never sent anywhere, unmasked). `record_list` lists existing takes even without the app open. A take stops itself at 15 minutes, and `record_list` says which takes did. The person's pointer is drawn in the pictures and film, with a ring on each press, unless they turned it off in Fragments' Settings; `record_start` takes `pointer: true | false` to choose for one take, and its answer says which was used. The agent cursor Fragments draws while an agent works is in the pictures either way.

### Your app's pages (`page_map`)

- **List them from source.** `page_map` reads the routes from your code with no app and no server, and says what source alone cannot know.
- **What Fragments can say about your app.** `page_map` and `design_system` both return the same `capability` record that the Fragments app uses. `line` is `exact` when pointing can name the element's line (a React development build that gives one), `file` for Vue, Svelte and Astro (no exact line; the component's file when the page gives it), or `none`. Either way the agent gets the element and where its CSS is written. `components` is `read` (React) or `none`. `share` is `build` when Share tries a static build (it sends pictures if the build cannot be made), or `pictures`. A workspace root has no record of its own: pass one of its apps as `app`.
- **Find missing page examples.** Ask your agent to use `discover-pages` to investigate dynamic routes from source and available browser evidence. Inside Fragments, its page tools can register one real example per pattern. A standalone plugin session reports verified candidates and unmet prerequisites, without registering examples or claiming screenshot coverage. Your app's source and data stay unchanged.

### Reusable React components in a frame set

In Design, select a JSX layer and choose **Create component** (⌥⌘K on Mac). Use the component picker to put another instance in this set. Select an instance to change inputs, add slot content, edit appearance, or detach. **Edit main** shows the React function and affected frames. A shared edit is one undoable change. **Apply to all** moves the chosen style into the definition and keeps other placements' local styles.

Agents can work with the same components. Read `frame_list {set, components:true}` to get definitions, input types, defaults, named layers, conflicts and locations. A location is the frame id and a UTF-16 `at` offset. Read the target frame's current revision and refresh positions after every edit. A definition's `rev` is separate. Send it as `expected` to reject an outdated definition.

For a code handoff, add `source:true` and the target frame `id` to this component list. Each `module` includes nested local definitions and suggested kit imports relative to the app root. Review `unplaced` and library imports. Each resolved project export in `origins` gives its relative file, export name and SHA-256. Check that digest against the actual file before editing. Read and merge newer code if it has changed. Never infer that a differently named component is interchangeable.

Send `frame_edit {set, edit:{id,rev,instance}}` with one of these instance actions.

| Action | Inputs and result |
| --- | --- |
| `create` | `at` of the selected opening tag, `name` in PascalCase. Simple text leaves become editable values. A container accepts a children slot. |
| `define` | `jsx` with one named function, optional initial props and slots. Defines and places the first instance. |
| `place` | `component` id and optional initial props, slots or styles. Put it in the root or supply the container's `at` and optionally a direct child's `before` offset. |
| `set` | `at` of an instance, any of `props`, `slots`, `style`. A slot takes JSX. Use `append:true` to add more. A null value clears that input. To target a named inner layer, include `layer` with a style. |
| `reset` | `at` plus optional `layer`. Removes style overrides. Props and slot content stay. |
| `promote` | `at` plus optional `layer`. Promote the root or named layer's local styles to the shared definition. |
| `update` | `component`, `expected` and the edited function as `jsx`. Use a frame that holds it. Clear or migrate incompatible inputs first. |
| `detach` | `at`. Keeps the current call and its inputs with a private local copy of its function. |

Example definition, saved inside the JSX module, using the frame's React and project kit.

```tsx
export default function Ticket({ city = "Oslo", guest }: {
  city?: "Oslo" | "Paris" | "Berlin"
  guest?: React.ReactNode
}) {
  return <section style={{padding: 16}}><strong data-name="City">{city}</strong>{guest}</section>
}
```

Use inline destructured types. Inputs support strings, string lists, numbers, booleans, literal choices and React element slots. Add JSDoc on inline prop declarations with one tag per line. Use `@control color` for a color or color list and `@control image` for a URL field. The inspector reads `@label`, `@placeholder`, `@option value Label`, `@min`, `@max`, `@step` and `@unit`. The engine enforces numeric bounds. Step and unit are editing hints. Only the first twelve list colors get inline pickers. Edit the whole list as JSON. A direct root and unique `data-name` labels allow style overrides. Kit components, React state and ordinary computations render in the project's actual kit. Computed calls may require a manual source edit. Use the ordinary frame editor for arbitrary modules or captured HTML. The component actions apply to saved editable JSX frames in the active set.

By default the engine checks the planned render before writing. A current picture can still have audit or type findings. Inspect `frame_see` with `judge:true`. For a rapid series of single-frame changes, `proof:false` acknowledges the saved source first and returns `picture:"pending"`. End the series with an explicit proof or `frame_see`. A shared component update stages all affected frames together. Each component can link up to 32 frames, including nested uses. The update must also fit within 16 million total pixels and the shared storage budget. Ordinary grouped edits with `also` remain limited to 12 frames. A returned `groupId` goes to `frame_edit {set, undo:{groupId,operationId}}` with a new operation id. Use the resulting operation id as the group for Redo. A single frame uses normal revisioned Undo. For a multi-frame update or promotion, pass a unique `edit.operationId` and `instance.component` to recover the receipt on an identical retry. A replay returns the original per-frame `revs` and `picture:"recorded"`. Read current revisions again even if the previous response never arrived.

A copy inside the set stays linked. Removing the last frame keeps indexed, reusable definitions in the set library. Place a retained definition in a saved JSX frame to edit it again. Older unindexed or unsupported declarations may exist only in the removed frame. Conflicting copies are reported before a shared write. The component editor never writes into a project. Use the normal reviewed `frame_use` workflow and inspect the actual project diff.

## Which tools need the Fragments app

- **Need the Fragments app open on your project:** `take`, `take_state`, `use`, `use_undo`, `selection`, `record_start`, `record_stop`, `link_publish`, `link_revise`, `link_review`, `link_reply`, `link_resolve`, `link_progress`, `link_list`, `link_manage`, and `frame_from_page` when capturing the app's own screen instead of a URL. Without the app, each says so in one line and does nothing.
- **Work both ways:** `see` and `judge` use the app when open; without it they take a local dev server `url` and judge Drift and the detail audit (not the ask). `frame_use` builds the picked frame through the app, with Undo and the built page checked against the frame, when the app is open; without the app it hands your agent the target file, the imports, and the stored source (for a long one, an outline and the call that reads it) to apply with its own edit tools, with no Undo and no check. `open`, `read`, `act`, and `set` use the Fragments app's stage inside a Fragments turn, attach to your signed-in Chrome when `target: "chrome"` is passed and enabled in Settings, and use headless Chromium otherwise.
- **Work with no app at all:** `check`, `explain`, `design_system`, `contract`, `contract_propose`, `contract_save`, `contract_undo`, `contract_review`, `page_map`, `record_list`, `save_test`, and all Frames drawing/editing/export tools (`frame`, `frame_stream`, `frame_edit`, `frame_see`, `frame_list`, `frame_states`, `frame_remove`, `frame_page`, `frame_export`, `frame_from_figma`, `frame_from_page` with `url`/`jsx`).

Get the app at [usefragments.com/download](https://usefragments.com/download?utm_source=plugin).

## Review your contract

Ask your agent to review this project's contract. In a host that supports MCP Apps, `contract_review` shows components, tokens (with live colour swatches, proportional spacing bars, corner-radius boxes, and `Aa` type badges), spacing, and check settings. Select **Review changes**, inspect the proposed files in Unified or Split diff mode, then choose **Save changes** to confirm those exact changes. **Undo last save** shows the saved change; **Confirm undo** restores its files if they have not changed since. **Not now** leaves pending choices unsaved.

The panel owns contract confirmation. Your host may additionally ask permission to run its write tool, and its restrictions still apply. Panel Save does not require MCP form elicitation or a change of permission mode. A denied call is not retried through another writer. Expired or stale proposals need a fresh review; an uncertain write outcome is checked before another write is allowed. Nothing is committed.

In a terminal, your agent shows the same state and proposed changes as text. The model-facing `contract_save` and `contract_undo` still require native confirmation. If that connection cannot display it or its approval policy automatically declines it, text inspection and proposals work but those tools do not write. The panel is the portable confirmation path in graphical hosts; all terminal permission modes are not certified.

### Host support

The local Claude Code/Codex plugin installation does not also register a hosted ChatGPT connector or a Claude Desktop extension. Panel support, permission handling, and app-only tool isolation must be tested on the actual connection. A browser/protocol harness does not establish native compatibility.

**Native acceptance, 15 October 2026:** the revised panel saved and undid an advisory contract in Codex desktop 26.1007.71326 Full access and Claude Desktop 2.37337.1 (macOS). Claude's connection had no native elicitation; panel Save/Undo issued none. Cancelling Undo kept the saved files. Both completed Undo tests restored the exact starting files. This verifies those desktop configurations, not every host version or terminal mode.

## What it runs

- **Node** from your PATH (22.9 or later) runs `assets/launch.cjs`. It checks every file the plugin ships against the SHA-256 in `PLUGIN_BUILD.json`, whose own hash the MCP configuration pins, then starts the engine, `engine/dist/cli.cjs`, which loads the TypeScript compiler beside it (`engine/dist/typescript.cjs`) on first use. The engine starts copies of itself as workers. Both bundles are minified; their licences are in `LICENSE` and `THIRD_PARTY_NOTICES.txt`, and `engine/dist/BUILD.json` records how they were built.
- **Hooks:** in Claude Code and Codex, four hooks (on a prompt, before and after an edit or shell command, and when a turn ends) call hidden tools of the plugin's own server and run no shell. In Cursor, `afterFileEdit` and `stop` run `assets/launch.cjs --hook post|stop` with the pinned receipt hash.
- **Git,** in your project, to read history and keep the copy described below. Git is told never to fetch (`GIT_NO_LAZY_FETCH=1`).
- **Your Chrome, Edge, Brave, or Chromium,** for Frames and headless browser tools: headless, with a new profile in your temp folder that is deleted when it closes, background networking off, and driven over a pipe rather than a port.
- **Your project's own esbuild and Sass** (and Tailwind, if it has one), loaded from its `node_modules`, to build the components a frame draws. A project with no esbuild or no Sass installed uses the ones the plugin carries (`assets/esbuild-carried`, esbuild itself, compressed: its own program on an Apple silicon Mac and its WebAssembly build elsewhere; and `assets/sass`, Sass in one file). The copy in Claude's plugin directory carries both too.

## What it reads, writes, and sends

- **Reads** your project's source, on your machine. **The plugin fetches nothing:** it never downloads code or updates; updates come through your host's plugin update. Its one network call of its own is the usage counts, on unless you turn them off (see the README's Privacy section), and its first result says so once: when it starts, which tools ran, whether each worked, a rough duration, how many frames a draw made, which kind of review link a publish made, when an agent turn that used it ends and that it was used that day, with the plugin version, your OS family, your agent app and a random install id; never names, paths, code or text. Its hooks count nothing until that line has been shown. To stop, say no to your agent (`usage`), turn off Share usage in the Fragments app's Settings, or set `DO_NOT_TRACK=1` (or `FRAGMENTS_TELEMETRY=0`); after a no, only that Settings switch turns counts back on. What it tells your agent joins the agent's conversation, like any tool result. Four things can reach past it, and each only when you or your agent ask for it:
  - `judge`, given an ask, has the Fragments app judge it with Claude on the account you already use there, so the ask and the words on the pictured page go to Claude, as they do in the app. `take` and `frame_use` have the app's agent build code, as it does in the app.
  - `link_publish`, `link_revise`, `link_reply`, `link_resolve`, `link_progress`, `link_list`, and `link_manage` talk to the open Fragments app, which publishes or updates links using your sign-in there.
  - `frame_from_page`, `open`, `read`, `act`, and `set` open the address they are given in the headless browser: normally your dev server on `localhost`. That page loads what it would load in your own browser.
  - A frame is drawn from your project's own stylesheets. If they load something from the web, such as a font, the browser loads it too.
- **Writes to your project only after you confirm** in the review panel or a supported native host dialog, and only the files each proposal lists: the contract's (`fragments.config.json` and files under `.fragments/`), `AGENTS.md` or `CLAUDE.md` for the components it asks agents to use, and, if you add the check to CI, `.github/workflows/fragments-drift.yml`. Nothing is committed. Saved local rules take effect immediately. Commit and push a CI check file to run it on GitHub.

## What it keeps, and for how long

It keeps its working files in one folder: in Claude Code, `~/.claude/plugins/data/fragments-fragments`; in Codex and Cursor, `~/.fragments/agent-state`. In it:

- **Earlier contents of the files a turn changes,** so Fragments can tell what the turn added. Cleared when the turn ends.
- **A git copy of your project's source** (`shadow`): the files it checks, copied the first time in a turn that the agent runs a shell command that could write, so Fragments can see what the command changed. Older versions of changed files go after an hour; the copy stays until you delete the folder.
- **Run records** (`sessions`): which files each turn changed, how long each check took, and which of your acts on a frame set the agent has been told (`heard.json`). Kept 7 days.
- **A compile cache** (`compile-cache`), so the checker starts faster.
- **Receipts** (`receipts`): one Markdown file per turn that had drift, with the agent's own words on any it kept. Kept 30 days.
- **Undo records** (`changes`, `contract`): the files a contract change wrote, before and after. Deleted after 7 days, at the next save or the next turn that ends with Fragments' hooks on.

Outside that folder, and outside your project:

- **Pictures** from `see` and `judge`, in `~/.fragments/runs`: each page's first and latest picture and what the app read on it, by run. The newest 20 runs of each project are kept, and a run keeps at most 200 pages and widths.
- **Frames**, in `~/.fragments/frames/`, a folder per project: each set's sources, pictures, verdicts, and what you did on it (notes, asks, picks, edits by hand), until you remove them. A frame you remove is kept 30 days, then deleted.
- **Recordings**, in `~/.fragments/recordings/`, a folder per project: pictures, `times.jsonl`, `marks.json`, and `film.mp4`, until you delete them.
- **The carried esbuild,** unpacked the first time a project without its own esbuild draws a frame, in `~/.fragments/esbuild/`: about 10 MB on an Apple silicon Mac (22 MB if its program cannot run), 12 MB elsewhere, a folder per esbuild version, until you delete it.

**Size:** about 27 MB for a repository of 3,800 source files over a week of use. Almost all of it is the git copy.

**To delete it,** remove the working folder. Fragments makes a new one the next time it runs.

## Update

In Claude Code:

```bash
claude plugin marketplace update fragments
claude plugin update fragments@fragments
```

In Codex:

```bash
codex plugin marketplace upgrade fragments
codex plugin add fragments@fragments
```

Codex picks up a new version only when you add the plugin again; a new session is not enough.

In Cursor: pull the latest `main` in your clone (`git -C ~/.fragments/agent-plugin pull`), copy it over your copy with `cp -R ~/.fragments/agent-plugin/plugins/fragments/. ~/.cursor/plugins/local/fragments` (the `/.` copies into the folder, never a second one inside it), and restart Cursor.

In Antigravity or other MCP hosts: pull the latest `main`, put the new hash from the README in your config (the launcher refuses the old one), and restart the MCP server.

### From the old plugin (0.9.0)

Update the same way. 1.0+ is a new plugin on a new engine, and it drops some of 0.9.0:

- **The `search`, `get`, and `tokens` tools.** The server was `fragments-workspace` and is now `fragments` in Claude Code (`fragments-drift` in Codex), with `check`, `explain`, `design_system`, and `contract`. Permission rules you wrote for the old server stop matching.
- **The legacy hosted contract and profile.** Everything runs on your machine.
- **Opening a preview, and `/fragments:create`**, with the `create` and `design-system-pass` skills. Ask your agent directly.

If you choose to migrate that project, preserve its old configuration first and review which rules you want to carry forward. Remove `@usefragments/cli` and only its hook entries (in `.claude/settings.json`, `.codex/hooks.json`, or `.cursor/hooks.json`) when you retire that engine, so two engines do not answer. Do not delete whole host settings files or another tool's hooks.

Legacy files can include `fragments.config.ts` (or `.js`), `fragments.manifest.json`, `.fragments/manifest.json`, and `.fragments/sync.json`. A `.fragments/tokens.json` with `catalogRevision` belongs to the old CLI; the current approved-token file uses `"version": 1` and a `tokens` list. Review and remove only obsolete files after preserving the policy you need. Until incompatible authority is resolved, Fragments reports incomplete coverage and leaves the configuration alone; an update does not authorize an automatic migration.

## Uninstall

In Claude Code:

```bash
claude plugin uninstall fragments@fragments
claude plugin marketplace remove fragments
```

In Codex:

```bash
codex plugin remove fragments@fragments
codex plugin marketplace remove fragments
```

Claude Code deletes the plugin's working folder when you uninstall it (add `--keep-data` to keep it). Codex does not: delete `~/.fragments/agent-state` yourself. In both, pictures, frames, recordings, and the carried esbuild stay in `~/.fragments/runs`, `~/.fragments/frames`, `~/.fragments/recordings`, and `~/.fragments/esbuild` until you delete them.

Turned it on in Claude's plugin directory (`fragments@synced`)? Turn it off there.

## Limits

- **Confirmation depends on the surface.** Compatible graphical panels use explicit Save changes and Confirm undo; the host must forward app-only tool calls and non-model metadata. Native model/terminal tools still need the host's confirmation dialog. Host permission denials remain in force; rendering alone grants no write access.
- **Shell writes:** a file the agent writes with a shell command, such as `cat > file`, gets no note right after the edit. Only edit tools say which files they changed.
- **Values the agent names:** if the agent's closing reply names a drifted value, for example one you asked it to keep, Fragments treats it as explained and lets the agent finish. Cursor does not give its stop hook the reply, so there a strict contract holds the turn once even then.
- **Very large files:** Fragments reads files up to 1 MB. If one of your app's stylesheets is bigger, or a file the agent changed is, Fragments does not guess: it tells you once a session that it cannot check, and why. Other big files, such as generated code or data, do not stop it.

## If something is wrong

- **"Fragments is off: it needs Node 22.9 or later":** your `node` is too old. Upgrade it, then restart the session.
- **"Fragments is off: Plugin build receipt changed"** (or "Packaged artifact changed", or "A file it needs is missing"): a plugin file changed or went missing after it was installed, so Fragments runs none of it. Reinstall the plugin from your host's plugin manager, then restart the session.
- **Codex says nothing about drift:** inspect `/hooks` and trust the hooks if you want automatic checks. Until current feedback establishes coverage, ask the agent to run `check` on its edits.
- **Claude Code shows hook errors:** run `node --version` in the same terminal you start Claude Code from.
- **Started from the Dock?** The Claude and Codex apps take your PATH from your login shell. If Fragments does not start there, check that `node --version` works in a new terminal window.

## Support

[Report an issue](https://github.com/fragments-sdk/agent-plugin/issues) · hello@usefragments.com · [Website](https://usefragments.com) · [Privacy](https://usefragments.com/privacy) · [Terms](https://usefragments.com/terms) · [Changes](https://github.com/fragments-sdk/agent-plugin/blob/main/CHANGELOG.md)
