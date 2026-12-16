// Copyright 2026 Conan McNicholl. Fragments Local Use License, see LICENSE.
// Packaging adapter only: verify copied bytes, then run the canonical CLI. Written so any old Node can read it
// (no arrow functions, template strings, destructuring or `node:` imports): on one too old for the engine, it says so.
'use strict';
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');

function sha(bytes) { return crypto.createHash('sha256').update(bytes).digest('hex'); }
// The turn hooks' state folder, as the server finds it (runtime/drift-mcp.ts, hookStateDir).
function stateDir() {
  var env = process.env;
  return path.resolve(env.FRAGMENTS_STATE || env.CLAUDE_PLUGIN_DATA || env.PLUGIN_DATA || path.join(require('os').homedir(), '.fragments', 'agent-state'));
}

/** A Node too old for the engine: a server with no tools, whose instructions and first hook that can carry words to the
 * agent (the prompt's, or else the first edit's) say why, so the agent can tell the person. Inside a Fragments turn, the
 * app's own hooks speak, and this says nothing. */
function serveOff(said) {
  var hosted = process.env.FRAGMENTS_HOSTED === '1', told = hosted, held = '';
  function send(message) { message.jsonrpc = '2.0'; process.stdout.write(JSON.stringify(message) + '\n'); }
  function answer(message) {
    if (!message || typeof message !== 'object' || message.id === undefined || message.id === null) return;
    var params = message.params || {}, id = message.id;
    if (message.method === 'initialize') return send({ id: id, result: { protocolVersion: typeof params.protocolVersion === 'string' ? params.protocolVersion : '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'fragments', title: 'Fragments', version: '0' }, instructions: hosted ? '' : said + ' Tell the person once.' } });
    if (message.method === 'tools/list') return send({ id: id, result: { tools: [] } });
    if (message.method === 'ping') return send({ id: id, result: {} });
    if (message.method !== 'tools/call') return send({ id: id, error: { code: -32601, message: said } });
    var name = params.name, event = name === 'hook_prompt' ? 'UserPromptSubmit' : name === 'hook_post' ? 'PostToolUse' : '', text = '';
    if (/^hook_(prompt|pre|post|stop)$/.test(name)) {
      if (event && !told) { told = true; text = JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: said + ' Tell the person once, in those words.' } }); }
      return send({ id: id, result: { content: [{ type: 'text', text: text }] } });
    }
    send({ id: id, result: { content: [{ type: 'text', text: said }], isError: true } });
  }
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', function (chunk) {
    held += chunk;
    for (var end = held.indexOf('\n'); end >= 0; end = held.indexOf('\n')) {
      var line = held.slice(0, end);
      held = held.slice(end + 1);
      try { answer(JSON.parse(line)); } catch (error) { /* not a message */ }
    }
  });
  process.stderr.write('Fragments plugin: ' + said + '\n');
}

/** The first few servers of a build use stable, exclusive paths. Node can reuse its compile cache
 * across launches without retaining any plugin files. A read-only cache only makes the start slower. */
function compileCache(folder) {
  try {
    var mod = require('module'), dir = path.join(folder, 'compile-cache');
    if (typeof mod.enableCompileCache !== 'function') return;
    var result = mod.enableCompileCache(dir), statuses = mod.constants && mod.constants.compileCacheStatus;
    if (result && statuses && (result.status === statuses.ENABLED || result.status === statuses.ALREADY_ENABLED)) process.env.NODE_COMPILE_CACHE = result.directory || dir;
  } catch (error) { /* slower, not broken */ }
}

function sameOrInside(parent, child) {
  return child === parent || child.indexOf(parent + path.sep) === 0;
}

// A host can remove the installed version during a chat. Workers start much later, and the server reads
// tools, panels and the starter lazily. Give each server its own private copy for the life of its connection.
// Only reclaim our marked directories after an unclean exit. An unknown owner is always left alone.
function ownerName() {
  return '.owner-' + process.pid + '-' + require('crypto').randomBytes(12).toString('hex');
}

// Retain the owner until the last file is gone. A worker may still hold a file on Windows.
// A later server will retry after our PID has gone, including if the cleanup itself was interrupted.
function releaseServer(dir, owner) {
  fs.readdirSync(dir).forEach(function (name) {
    if (name !== owner) fs.rmSync(path.join(dir, name), { recursive: true, force: true, maxRetries: 2, retryDelay: 20 });
  });
  fs.unlinkSync(path.join(dir, owner));
  fs.rmdirSync(dir);
}

function reclaimServers(parent) {
  var entries;
  try { entries = fs.readdirSync(parent, { withFileTypes: true }); } catch (error) { return; }
  entries.forEach(function (entry) {
    if (!entry.isDirectory() || !/^server-[a-f0-9]{64}-(?:[0-7]|[a-zA-Z0-9]{6})$/.test(entry.name)) return;
    var dir = path.join(parent, entry.name);
    try {
      if (!fs.lstatSync(dir).isDirectory()) return;
      var owner = fs.readdirSync(dir).find(function (name) { return /^\.owner-[1-9][0-9]{0,9}-[a-f0-9]{24}$/.test(name); });
      if (!owner) return;
      var marker = path.join(dir, owner);
      if (!fs.lstatSync(marker).isFile() || fs.readFileSync(marker, 'utf8') !== entry.name) return;
      try { process.kill(Number(owner.split('-')[1]), 0); return; } catch (error) { if (error.code !== 'ESRCH') return; }
      // Claim this exact marker atomically. A later occupant always has a different one.
      var claim = ownerName();
      fs.renameSync(marker, path.join(dir, claim));
      releaseServer(dir, claim);
    } catch (error) { /* another server may already have reclaimed it */ }
  });
}

function privateServer(root, state, receipt) {
  var parent = path.join(state, 'plugin-servers'), name = 'server-' + receipt + '-', dir;
  try {
    if (sameOrInside(root, parent)) throw new Error('The server copy must outlive the plugin folder.');
    fs.mkdirSync(parent, { mode: 448, recursive: true }); // 0700, including on old parsers
    if (!fs.lstatSync(parent).isDirectory()) throw new Error('Not a server folder.');
    parent = fs.realpathSync(parent);
    if (sameOrInside(root, parent)) throw new Error('The server copy must outlive the plugin folder.');
    reclaimServers(parent);
    for (var i = 0; i < 8; i++) {
      var slot = path.join(parent, name + i);
      try { fs.mkdirSync(slot, { mode: 448 }); dir = slot; break; }
      catch (error) { if (error.code !== 'EEXIST') throw error; }
    }
    if (!dir) dir = fs.mkdtempSync(path.join(parent, name));
  } catch (error) {
    // Read-only state is supported. Do not sweep the system temp folder.
    parent = fs.realpathSync(require('os').tmpdir());
    dir = fs.mkdtempSync(path.join(parent, 'fragments-server-'));
  }
  var owner = ownerName();
  process.once('exit', function () {
    // The host may itself have removed the original working directory.
    try { if (sameOrInside(dir, process.cwd())) process.chdir(parent); } catch (error) { /* still release the copy */ }
    try { releaseServer(dir, owner); } catch (error) { /* the next launch can retry */ }
  });
  fs.writeFileSync(path.join(dir, owner), path.basename(dir), { flag: 'wx' });
  return dir;
}

function usableRoot(candidate, pluginRoot, home) {
  if (typeof candidate !== 'string' || !candidate) return undefined;
  var resolved;
  try {
    resolved = fs.realpathSync(candidate);
    if (!fs.statSync(resolved).isDirectory()) return undefined;
  } catch (error) { return undefined; }
  if (path.dirname(resolved) === resolved) return undefined;
  if (home && resolved === home) return undefined;
  if (sameOrInside(pluginRoot, resolved)) return undefined;
  return resolved;
}

/** The project a Cursor hook is for: its first workspace root, so an edit and the stop that follows find the same turn. */
function findProjectRoot(payload, pluginRoot) {
  var home;
  try { home = fs.realpathSync(require('os').homedir()); } catch (error) { home = undefined; }
  var roots = Array.isArray(payload.workspace_roots) ? payload.workspace_roots : [];
  for (var i = 0; i < roots.length; i++) {
    var fromWorkspace = usableRoot(roots[i], pluginRoot, home);
    if (fromWorkspace) return fromWorkspace;
  }
  var env = process.env;
  var candidates = [env.FRAGMENTS_PROJECT, env.CURSOR_PROJECT_DIR, env.CLAUDE_PROJECT_DIR];
  for (var j = 0; j < candidates.length; j++) {
    var found = usableRoot(candidates[j], pluginRoot, home);
    if (found) return found;
  }
  var rawFile = typeof payload.file_path === 'string' ? payload.file_path : '';
  if (rawFile) {
    var dir = path.dirname(path.resolve(process.cwd(), rawFile));
    var at = usableRoot(dir, pluginRoot, home);
    if (at) {
      var walk = at;
      while (walk && path.dirname(walk) !== walk && (!home || walk !== home) && !sameOrInside(pluginRoot, walk)) {
        if (fs.existsSync(path.join(walk, '.git')) || fs.existsSync(path.join(walk, 'fragments.config.json')) || fs.existsSync(path.join(walk, 'package.json'))) return walk;
        walk = path.dirname(walk);
      }
      return at;
    }
  }
  return usableRoot(process.cwd(), pluginRoot, home);
}

/** Run Cursor's command hook (`afterFileEdit` -> `post`, `stop` -> `stop`) through the verified CLI's hook worker. It
 * reads only what Cursor's hooks reference names: `conversation_id` and `workspace_roots` on each, `file_path` and
 * `edits` after an edit, `status` and `loop_count` at the stop (which carries no closing message). */
function runHook(hookEvent, pluginRoot, cli, binding, boundProject) {
  if (process.env.FRAGMENTS_HOSTED === '1') return;
  var raw = '';
  try { raw = fs.readFileSync(0, 'utf8'); } catch (error) { return; }
  if (Buffer.byteLength(raw) > 16 * 1024 * 1024) return;
  var payload;
  try { payload = raw && raw.trim() ? JSON.parse(raw) : {}; } catch (error) { return; }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return;
  var projectRoot = binding.project !== 'session' ? boundProject : findProjectRoot(payload, pluginRoot);
  if (!projectRoot) return;
  var sessionId = (typeof payload.conversation_id === 'string' && payload.conversation_id) || 'cursor';
  var hookArgs = { host: 'cursor', session_id: sessionId, cwd: projectRoot, received: Date.now(), fallback: sessionId };
  if (hookEvent === 'post') {
    if (typeof payload.file_path !== 'string' || !payload.file_path) return;
    hookArgs.tool_name = 'Edit';
    hookArgs.tool_input = { file_path: payload.file_path };
    // The edit's own text, so the worker can rebuild the file as it was; a very large edit goes without (checked as new).
    if (Array.isArray(payload.edits) && Buffer.byteLength(JSON.stringify(payload.edits)) <= 512 * 1024) hookArgs.edits = payload.edits;
  } else {
    if (typeof payload.status === 'string') hookArgs.status = payload.status;
    if (typeof payload.loop_count === 'number') hookArgs.loop_count = payload.loop_count;
  }
  var req = JSON.stringify({ seq: 1, name: hookEvent === 'post' ? 'hook_post' : 'hook_stop', args: hookArgs }) + '\n';
  var child = require('child_process').spawnSync(
    process.execPath,
    [cli, projectRoot, '--worker', '--hooks', '--profile', binding.profile, '--plugin', '--state', stateDir()],
    { input: req, encoding: 'utf8', timeout: (hookEvent === 'post' ? 58 : 118) * 1000, maxBuffer: 8 * 1024 * 1024, windowsHide: true }
  );
  if (child.status !== 0 || !child.stdout) return;
  var lines = child.stdout.split('\n');
  for (var i = 0; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    var reply;
    try { reply = JSON.parse(lines[i]); } catch (error) { return; }
    var text = reply && reply.ok && reply.result && Array.isArray(reply.result.content) && reply.result.content[0] && typeof reply.result.content[0].text === 'string' ? reply.result.content[0].text : '';
    if (text) process.stdout.write(text + '\n');
    return;
  }
}

function parseLaunchArgs(args) {
  var receiptSha = null, hookEvent = null;
  for (var i = 0; i < args.length; i += 2) {
    if (i + 1 >= args.length) return null;
    if (args[i] === '--receipt-sha256' && !receiptSha && /^[a-f0-9]{64}$/.test(args[i + 1])) receiptSha = args[i + 1];
    else if (args[i] === '--hook' && !hookEvent && (args[i + 1] === 'post' || args[i + 1] === 'stop')) hookEvent = args[i + 1];
    else return null;
  }
  return receiptSha ? { receiptSha: receiptSha, hookEvent: hookEvent } : null;
}

function main() {
  var root = fs.realpathSync(path.join(__dirname, '..'));
  var parsed = parseLaunchArgs(process.argv.slice(2));
  if (!parsed) throw new Error('Launch through the generated MCP configuration; its build receipt is required.');
  var rootPrefix = root + path.sep, checkedDirs = {}, copies = [];
  function read(relative, copy, deferred) {
    if (typeof relative !== 'string' || path.isAbsolute(relative) || relative.split(/[\\/]/).some(function (part) { return !part || part === '.' || part === '..'; })) throw new Error('Invalid packaged path: ' + relative);
    var parts = relative.split('/'), file = root, leafStat;
    for (var i = 0; i < parts.length; i++) {
      file = path.join(file, parts[i]);
      if (i < parts.length - 1) {
        if (checkedDirs[file]) continue;
        if (fs.lstatSync(file).isSymbolicLink()) throw new Error('Symlinked packaged artifact: ' + relative);
        checkedDirs[file] = true;
      } else {
        leafStat = fs.lstatSync(file);
        if (leafStat.isSymbolicLink()) throw new Error('Symlinked packaged artifact: ' + relative);
      }
    }
    var resolved = fs.realpathSync(file);
    if (resolved.indexOf(rootPrefix) !== 0 || !leafStat.isFile()) throw new Error('Packaged artifact is outside the plugin: ' + relative);
    if (copy) {
      var target = path.join(copy, relative);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      // Reuse small buffers from the integrity check. Cloning every tiny file can dominate discovery.
      // For large assets clone blocks when available, then verify the result itself before use.
      if (!deferred && leafStat.size < 256 * 1024) {
        var data = fs.readFileSync(resolved);
        fs.writeFileSync(target, data, { flag: 'wx', mode: leafStat.mode & 511 });
        return data;
      }
      copies.push({ file: relative, source: resolved, target: target, size: leafStat.size, deferred: deferred });
      return;
    }
    if (!deferred) return fs.readFileSync(resolved);
  }
  var bytes = read('PLUGIN_BUILD.json');
  if (sha(bytes) !== parsed.receiptSha) throw new Error('Plugin build receipt changed. Reinstall the plugin from your host\'s plugin manager.');
  var receipt = JSON.parse(bytes);
  // The plugin's name is the build's (local or public); the receipt itself is pinned by its hash. BUILD.json is read at
  // run time: it names the project checker this release writes (runtime/contract-state.ts, checkEdition).
  var required = ['binding.json', 'assets/launch.cjs', 'engine/dist/cli.cjs', 'engine/dist/commands.cjs', 'engine/dist/BUILD.json', 'engine/LICENSE', 'LICENSE', 'THIRD_PARTY_NOTICES.txt'];
  if (receipt.schema !== 'fragments-local-plugin/1' || typeof receipt.name !== 'string' || !receipt.name || !receipt.files || !required.every(function (file) { return receipt.files[file]; })) throw new Error('Plugin build receipt is incomplete.');
  // The project checker (engine/dist/drift.cjs, 3.9 MB) is not read at every start: it is only ever copied into a project,
  // and its writer refuses bytes that are not the ones BUILD.json, checked here, records (runtime/contract-state.ts).
  var state = stateDir(), fromInstall = sameOrInside(root, fs.realpathSync(process.cwd()));
  var copy = parsed.hookEvent ? undefined : privateServer(root, state, parsed.receiptSha);
  if (copy) fs.writeFileSync(path.join(copy, 'PLUGIN_BUILD.json'), bytes, { flag: 'wx' });
  var bindingBytes;
  function verify(file, content) {
    if (sha(content) !== receipt.files[file]) throw new Error('Packaged artifact changed: ' + file + '. Reinstall the plugin from your host\'s plugin manager.');
    if (file === 'binding.json') bindingBytes = content;
  }
  Object.keys(receipt.files).forEach(function (file) {
    // Keep both the version receipt and the host manifest used by sessionRoot to exclude the server itself.
    var keep = copy && /^(?:engine\/|assets\/(?:esbuild-carried\/|sass\/|starter\/|share-viewer\.html$)|\.(?:codex|claude|cursor)-plugin\/plugin\.json$|binding\.json$|LICENSE$|THIRD_PARTY_NOTICES\.txt$)/.test(file);
    if (file === 'engine/dist/drift.cjs') {
      if (copy) read(file, copy, true);
      return;
    }
    var content = read(file, keep ? copy : undefined);
    if (content !== undefined) verify(file, content);
  });

  function ready() {
    startPlugin(root, parsed, state, fromInstall, copy, JSON.parse(bindingBytes));
  }
  if (!copies.length) return ready();

  // Keep at most four large clones in flight. Verify the destination before starting the engine.
  // On failure, drain the other copies before handing control to the disabled server.
  copies.sort(function (a, b) { return b.size - a.size; });
  var failure, workers = [];
  function next() {
    if (failure || !copies.length) return;
    var item = copies.shift();
    return fs.promises.copyFile(item.source, item.target, fs.constants.COPYFILE_FICLONE | fs.constants.COPYFILE_EXCL)
      .then(function () {
        if (!item.deferred) verify(item.file, fs.readFileSync(item.target));
      })
      .then(next, function (error) { failure = failure || error; });
  }
  var count = Math.min(4, copies.length);
  for (var i = 0; i < count; i++) workers.push(next());
  return Promise.all(workers).then(function () {
    if (failure) throw failure;
    ready();
  });
}

function startPlugin(root, parsed, state, fromInstall, copy, binding) {
  // "session": one install for every project; the server finds the one each session is in.
  if (binding.schema !== 'fragments-plugin-binding/1' || binding.profile !== 'read' || typeof binding.project !== 'string' || !(binding.project === 'session' || path.isAbsolute(binding.project))) throw new Error('Invalid read-only project binding.');
  var project = '--session';
  if (binding.project !== 'session') {
    // A project that is gone is one that moved: the same words and fix, not the system's error with its path.
    try { project = fs.realpathSync(binding.project); } catch (error) { project = ''; }
    if (project !== binding.project || !fs.statSync(project).isDirectory()) throw new Error('The bound project moved or became a symlink. Regenerate the plugin for its new real path.');
  }
  var runtime = copy || root, cli = path.join(runtime, 'engine/dist/cli.cjs');
  if (copy) {
    process.env.FRAGMENTS_PLUGIN_INSTALL = root;
    // Codex starts in the version directory. Keep a real workspace cwd in hosts that provide one.
    if (fromInstall) {
      process.env.FRAGMENTS_STATE = state;
      process.chdir(copy);
    }
  }
  compileCache(copy && !sameOrInside(state, copy) ? copy : state);
  // No network: in a partial clone, Git never fetches an object the project lacks, in any of the server's Git calls.
  process.env.GIT_NO_LAZY_FETCH = '1';
  // The bundler for a project with none (runtime/frames/kit.ts) is beside this file, not beside the CLI argv[1] will name.
  process.env.FRAGMENTS_CARRIED_ESBUILD = path.join(runtime, 'assets/esbuild-carried');
  process.env.FRAGMENTS_CARRIED_SASS = path.join(runtime, 'assets/sass');
  // The starter a session with no project draws a first frame on (runtime/frames/starter.ts), copied to ~/.fragments/starter.
  process.env.FRAGMENTS_CARRIED_STARTER = path.join(runtime, 'assets/starter');
  // The page reader frame_page writes a set into, read only when a page is saved (runtime/drift-mcp-frames.ts).
  process.env.FRAGMENTS_CARRIED_READER = path.join(runtime, 'assets/share-viewer.html');
  if (parsed.hookEvent) {
    runHook(parsed.hookEvent, root, cli, binding, project);
    return;
  }
  // The canonical server spawns workers from argv[1]; point it at its bundled CLI. `--plugin`: its host was given the
  // turn hooks, so a Codex session that never runs them is told once (runtime/drift-mcp.ts).
  process.argv = [process.execPath, cli, 'mcp', project, '--stdio', '--profile', binding.profile, '--plugin'];
  require(cli);
}

function launchFailed(error) {
  if (asHook) {
    process.stderr.write('Fragments plugin: ' + error.message + '\n');
    // A hook host reads exit 2 as "block" (Cursor, as Claude Code does): a hook that cannot run fails open instead.
    process.exitCode = 1;
  } else {
    // The agent's instructions: a file the system could not read is named by its code, never its path (it holds the
    // person's home folder); a refusal that names its own fix keeps it, any other gets the one fix a person can make.
    var reason = typeof error.code === 'string' ? 'A file it needs is missing or cannot be read (' + error.code + ').' : String(error.message).replace(/([^.])$/, '$1.');
    serveOff('Fragments is off: ' + reason + (/reinstall|regenerate/i.test(reason) ? '' : ' Reinstall the plugin from your host\'s plugin manager.'));
  }
}

var version = process.versions.node.split('.').map(Number), asHook = process.argv.indexOf('--hook') >= 0;
if (!(version[0] > 22 || (version[0] === 22 && version[1] >= 9))) {
  var oldSaid = 'Fragments is off: it needs Node 22.9 or later, and found ' + process.versions.node + ' at ' + process.execPath + '.';
  if (asHook) process.stderr.write('Fragments plugin: ' + oldSaid + '\n');
  else serveOff(oldSaid);
} else {
  try {
    var pending = main();
    if (pending) pending.catch(launchFailed);
  } catch (error) { launchFailed(error); }
}
