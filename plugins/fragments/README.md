<p align="center"><img src="https://raw.githubusercontent.com/fragments-sdk/agent-plugin/main/plugins/fragments/assets/logo.png" width="96" alt="Fragments"></p>

# Fragments in Claude Code, Codex, Cursor, and MCP

Prototype on your real React components in ~2 seconds, catch design drift on every edit, and inspect your running app straight from your coding agent. **Free, local, zero sign-in.**

<p align="center"><a href="#install"><img src="https://raw.githubusercontent.com/fragments-sdk/agent-plugin/media/frames-proof.gif" width="520" alt="A recorded run: an agent draws three directions of a landing page using a project's own Button, Input and Card, and audits each frame automatically"></a></p>

One ask, three layout directions drawn in seconds on a React project's own `Button`, `Input`, and `Card`, then checked for AA contrast, 4px spacing grid, alignment, and target sizes before any source file changes.

## Install

Needs **Node 22.9+**. Frames and headless inspection use your existing Chrome, Edge, Brave, or Chromium.

### Claude Code (2 commands, no account)

```bash
claude plugin marketplace add fragments-sdk/agent-plugin
claude plugin install fragments@fragments
```

Restart any open Claude Code session.

### Codex (2 commands, no account)

```bash
codex plugin marketplace add fragments-sdk/agent-plugin
codex plugin add fragments@fragments
```

On first launch in Codex, choose **Trust all and continue** when asked to review Fragments hooks (or run `/hooks` and press `t` later).

### Cursor (packaged plugin with hooks)

Clone the repository and copy `plugins/fragments` into Cursor's local plugins (Cursor skips a link to a folder outside them):

```bash
git clone https://github.com/fragments-sdk/agent-plugin.git ~/.fragments/agent-plugin
mkdir -p ~/.cursor/plugins/local
cp -R ~/.fragments/agent-plugin/plugins/fragments/. ~/.cursor/plugins/local/fragments
```

Restart Cursor. It loads the Fragments MCP server (`mcp/cursor.json`) and two hooks (`hooks/cursor.json`): one after each edit, one when the agent stops. Cursor passes only the stop hook's answer to the agent, so drift reaches it there when a strict contract holds the turn; otherwise ask your agent to run `check` after UI edits.

### Antigravity and other MCP hosts

Clone the repository once:

```bash
git clone https://github.com/fragments-sdk/agent-plugin.git ~/.fragments/agent-plugin
```

Add the stdio MCP server to your host config (Antigravity MCP settings, `~/.cursor/mcp.json`, or any MCP client), replacing `<you>` with your username:

```json
{
  "mcpServers": {
    "fragments": {
      "command": "node",
      "args": [
        "/Users/<you>/.fragments/agent-plugin/plugins/fragments/assets/launch.cjs",
        "--receipt-sha256",
        "4e436ce2a6eeee15dffc5fb883565eeb1a7c80de1f963d7ecbf8f0a1ceefd00b"
      ]
    }
  }
}
```

On Windows, use `"C:/Users/<you>/.fragments/agent-plugin/plugins/fragments/assets/launch.cjs"`. Starting through `launch.cjs` verifies the plugin's SHA-256 receipt, enables Node's compile cache, and wires the carried esbuild, Sass, starter, and share-viewer assets for projects without their own bundler. After you pull an update, copy the new hash from this README into your config. These hosts run no Fragments hooks, so ask your agent to run `check` after UI edits.

### One-shot CLI check (any terminal or CI, nothing installed)

```bash
npx -y github:fragments-sdk/agent-plugin .
```

Pass `--since main` to check only new drift on a branch (`--since origin/main` in a CI checkout, which has only the remote's branch; it needs the full history, `fetch-depth: 0` in GitHub Actions), or `--json` for machine-readable output.

## What you get

- **Design previews.** Ask your agent for two layouts or a set of empty, loading and error states. Frames can use your React components and design tokens. Inspect the result and any reported contrast, spacing or alignment issues before you apply changes.
- **Self-growing contract and one drift engine:** Drift is code that leaves your tokens and components. Fragments infers rules from your repo, checks every edit, and ends with a receipt (`Fragments receipt: 3 fixed, 1 kept, 0 open`). Open `contract_review` for swatches, Unified/Split diffs, and Undo, or run `--since <base>` in CI.
- **Headless browser inspection (`open`, `read`, `act`, `see`, `judge`, `page_map`):** Drive your dev server, inspect routes, check accessibility and console errors, and run visual audits from your terminal.
- **Live multi-page canvas (with free Fragments Desktop):** View every running page across desktop and phone widths at once, including behind sign-in. Click any element for its React file and line, measure spacing, or force interactive states. Your agent reads what you selected with `selection`: the open page, the element's file and line, and the picked frame. Turn a picked frame into real code (`frame_use`) with diffs and Undo.
- **Hosted review links back to your agent (with Fragments Desktop):** Share a review link (`link_publish`) so teammates inspect and pin comments in any browser with no install. Pull threads into your agent (`link_review`), push updates (`link_revise`), and resolve threads (`link_resolve`). Free: 3 new links a month. Pro: no limit.
- **Free zero-login plugin and built-in Record:** The plugin is free with no sign-in required. Pair it with the free **Fragments Desktop** app (Mac Apple Silicon and Windows x64) for Canvas and Review Links. Use built-in Record (`record_start`, `record_stop`, `record_list`) for clean MP4 turn walkthroughs.

**[Download Fragments Desktop for Mac or Windows](https://www.usefragments.com/download?utm_source=github&utm_medium=readme&utm_campaign=nov-100)**

## Try it in 30 seconds

1. **Test live drift catching:** Ask your agent *"add a small footer with `padding: 20px` and `#6b7280` text"*. It names the Fragments finding right after the edit (in Claude Code and Codex; in Cursor and other hosts, ask it to run `check`).
2. **Test real-component Frames:** Ask your agent *"draw 3 layout directions for a settings header using our existing components before editing any files"*.

## Plugin only vs. with Fragments Desktop

| Capability | Plugin only (zero sign-in) | With Fragments Desktop |
| --- | --- | --- |
| Draw, audit, and export real-component Frames | Yes (`frame_use` hands the code to your agent) | Yes + live canvas and pick to build with Undo (`frame_use`) |
| Live edit checks, receipts, and GitHub CI | Yes | Yes + visual Drift view |
| Contract review panel, save, and Undo | Yes | Yes |
| Headless browser (`open`/`read`/`act`) and `page_map` | Yes | Yes |
| Visual `see` and `judge` on localhost | Yes (drift + detail audit) | Yes (ask judge, interactive states, signed-in pages) |
| Live multi-page canvas, before/after Undo, built-in Record | No | Yes |
| Hosted review links (`link_publish`, `link_review`, `link_revise`) | No | Yes (Free: 3 new links a month; Pro: no limit) |

## Privacy and what it touches

- **Runs locally.** The plugin fetches no updates; they come through your host. Its one network call is the usage count below, which you can turn off.
- **Usage counts, on unless you turn them off.** The plugin sends usage counts so it can be made better, and its first result in your agent says so once. It sends when it starts, which tools ran, whether each worked, a rough duration, how many frames a draw made, when an agent turn that used it ends, and that it was used that day, with the plugin version, your OS family, your agent app (Claude Code, Codex, Cursor, …) and a random install id kept in `~/.fragments/plugin-usage.json`. No names, paths, code or text: never your files, project names, prompts, errors or URLs. Its hooks count nothing until that line has been shown. To stop, say no to your agent (it records your word with `usage`), turn off Share usage in the Fragments app's Settings, or set `DO_NOT_TRACK=1` (or `FRAGMENTS_TELEMETRY=0`). An agent cannot turn counts back on after a no; only Share usage in the Fragments app can. CI and test runs never send.
- **Never edits your repo silently.** Contract and CI writes (`fragments.config.json`, `.fragments/*`, `AGENTS.md`/`CLAUDE.md`, GitHub Actions check file) require your confirmation in the review panel or host dialog. Nothing is committed.
- **Keeps working state outside your project:** `~/.claude/plugins/data/fragments-fragments` (or `~/.fragments/agent-state`), `~/.fragments/frames/`, and `~/.fragments/runs/`. Delete those folders any time to reset.
- **Exceptions only when you explicitly ask:** `frame_from_page`, `open`, `read`, `act`, and `set` open the URL you pass in headless Chromium; `judge`, `take`, `frame_use`, `selection`, `record_start`, and `link_*` talk locally to the open Fragments Desktop app.

## More

[Full reference and troubleshooting](https://github.com/fragments-sdk/agent-plugin/blob/main/REFERENCE.md) · [Changelog](https://github.com/fragments-sdk/agent-plugin/blob/main/CHANGELOG.md) · [Report an issue](https://github.com/fragments-sdk/agent-plugin/issues) · [usefragments.com](https://usefragments.com) · hello@usefragments.com

## License

Free to use for your own projects, including commercial ones, under the Fragments Local Use License; see [LICENSE](LICENSE).
