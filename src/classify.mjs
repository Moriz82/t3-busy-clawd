/** Turns one T3 Code turn item into an action id from ACTIONS plus a short detail that is safe to show. */
import { ACTIONS } from './activity.mjs'

const IMAGE_FILE = /\.(png|jpe?g|webp|gif|svg|bmp|ico|avif)$/i

/** First match wins. Matched against the bare tool name, without its server prefix. */
const TOOL_RULES = [
  [/^(html_preview|html_render|t3_theme_\w+|Artifact|publish_\w+|edit_version)$/i, 'preview'],
  [/^(preview_|t3_preview_|device_|browser_)|playwright|puppeteer/i, 'browser'],
  [/^(t3_thread_handoff|t3_worktree_handoff|t3_thread_transfer)$/i, 'handoff'],
  [/^(t3_thread_send|send_?message|send_input|followup_task)/i, 'message'],
  [/^(send_to_user|t3_submit_output|StructuredOutput|reply)/i, 'reply'],
  [/^(delegate_task|create_threads|t3_thread_launch|spawn_agent|invoke_subagent|Agent|Task|Workflow)$/i, 'delegate'],
  [/^(t3_thread_wait|t3_background_wait|task_status|wait|wait_agent|TaskOutput)$/i, 'wait'],
  [/schedule|^cron|^automation/i, 'schedule'],
  [/^(request_secret|vault_unlock)$/i, 'secret'],
  [/^(AskUserQuestion|request_user_input|ask_\w+)$/i, 'question'],
  [/^(Enter|Exit)PlanMode$/i, 'plan'],
  [/^(TodoWrite|TodoRead|update_plan|Task(Create|Update|List|Get))$/i, 'todo'],
  [/^(ToolSearch|tool_search|orchestrator_capabilities)$/i, 'search'],
  [/pull_request|^ci_|^gh_pr/i, 'pr'],
  [/issue/i, 'issue'],
  [/^(t3_|task_cancel$|TaskStop$)/i, 'thread'],
  [/^(Skill|read_skill|activate_skill)$/i, 'skill'],
  [/image|imagegen|screenshot/i, 'image'],
  [/^web|search_web|web_?(search|fetch)|read_url|^fetch/i, 'web'],
  [/browser|chrome/i, 'browser'],
  [/computer[-_]?use|cua[-_]?linux|desktop|mouse|keyboard|click/i, 'desktop'],
  [/^(write|write_file|write_to_file|create_file)$/i, 'write'],
  [/edit|patch|replace|notebook|^write|^update/i, 'edit'],
  [/^(manage_task|Bash|BashOutput|KillShell|Monitor|exec|exec_command|write_stdin|run_command|shell|terminal)$/i, 'command'],
  [/grep|glob|search|find/i, 'search'],
  [/read|view|^(list|get|ls|cat|lsp|inspect)|status/i, 'read'],
]

const SERVER_RULES = [
  [/browser|chrome|playwright|puppeteer/i, 'browser'],
  [/cua|computer[-_]?use|desktop/i, 'desktop'],
  [/perplexity|tavily|brave|exa$/i, 'web'],
]

export function splitToolName(toolName) {
  const name = String(toolName || '').replace(/^Run (?=\w+$)/, '')
  const mcp = /^mcp__(.+?)__(.+)$/.exec(name)
  if (mcp) return { server: mcp[1], tool: mcp[2] }
  const dot = name.lastIndexOf('.')
  return dot > 0 ? { server: name.slice(0, dot), tool: name.slice(dot + 1) } : { server: '', tool: name }
}

const baseName = path => String(path).split(/[\\/]/).filter(Boolean).pop() || ''

/** A file's basename when it really looks like one; anything else could be free text or a secret. */
function safeFile(path) {
  const name = baseName(path)
  return /^[\w.@+-]{1,48}$/.test(name) && (/\.[a-z]\w{0,7}$/i.test(name) || /^(Makefile|Dockerfile|LICENSE)$/.test(name)) ? name : null
}

function readFile(path) {
  if (baseName(path) === 'SKILL.md') return { action: 'skill', detail: safeWord(baseName(String(path).slice(0, -'/SKILL.md'.length))) }
  return { action: IMAGE_FILE.test(path) ? 'image' : 'read', detail: safeFile(path) }
}

/** The tool agents pick their look with. Each client puts the name of the server before it in its own way. */
export const isLookTool = toolName => /(^|[^a-z])clawd_look$/.test(toolName ?? '')

const safeWord = word => (/^[\w:.-]{1,40}$/.test(word || '') ? word : null)

/** @returns {{action:string, detail:string|null, known:boolean}} known is false when no rule fits the tool. */
export function classifyTool(toolName, input = {}) {
  const { server, tool } = splitToolName(toolName)
  const rule = SERVER_RULES.find(([re]) => re.test(server)) || TOOL_RULES.find(([re]) => re.test(tool))
  if (!rule) return { action: 'command', detail: safeWord(tool), known: false }
  const action = rule[1]
  const path = input?.file_path ?? input?.path ?? input?.notebook_path ?? input?.AbsolutePath ?? input?.TargetFile
  if (action === 'skill') return { action, detail: safeWord(input?.skill), known: true }
  if (action === 'read' && path) return { ...readFile(path), known: true }
  if (['edit', 'write', 'image', 'preview'].includes(action)) return { action, detail: path ? safeFile(path) : null, known: true }
  if (/^(ToolSearch|tool_search|orchestrator_capabilities)$/i.test(tool)) return { action, detail: 'tools', known: true }
  return { action, detail: null, known: true }
}

/** Split a shell script into pipelines of simple commands, each a list of words. Quotes keep words together. */
function parseShell(script) {
  const pipelines = []
  let pipeline = [[]]
  let word = null
  const endWord = () => {
    if (word !== null) pipeline.at(-1).push(word)
    word = null
  }
  const endPipeline = () => {
    endWord()
    const commands = pipeline.filter(words => words.length > 0)
    if (commands.length > 0) pipelines.push(commands)
    pipeline = [[]]
  }
  for (let i = 0; i < script.length; i++) {
    const ch = script[i]
    if (ch === '\\') {
      if (script[++i] !== '\n') word = (word ?? '') + (script[i] ?? '')
    } else if (ch === "'" || ch === '"') {
      word ??= ''
      for (i++; i < script.length && script[i] !== ch; i++) {
        if (ch === '"' && script[i] === '\\') i++
        word += script[i] ?? ''
      }
    } else if (ch === '#' && word === null) {
      while (i + 1 < script.length && script[i + 1] !== '\n') i++
    } else if (ch === '>' || ch === '<') {
      if (/^[\d&]$/.test(word ?? '')) word += ch
      else {
        endWord()
        word = ch
      }
      while (script[i + 1] === ch || script[i + 1] === '&') word += script[++i]
      endWord()
    } else if (ch === '|' && script[i + 1] !== '|') {
      endWord()
      pipeline.push([])
    } else if (ch === '\n' || ch === ';' || ch === '&' || ch === '|') {
      endPipeline()
    } else if (/\s/.test(ch)) {
      endWord()
    } else {
      word = (word ?? '') + ch
    }
  }
  endPipeline()
  return pipelines
}

const HEREDOC = /(?<!<)<<(?!<)-?\s*\\?(['"]?)(\w+)\1([^\n]*)(?:\n([\s\S]*?)(?:\n[ \t]*\2(?=\W|$)|$)|$)/g
const NOISE = /^(cd|pushd|popd|set|setopt|export|source|\.|echo|printf|mkdir|sleep|true|false|:|local|declare|readonly|unset|trap|wait|exit|return|shopt|ulimit|umask|test|\[|\[\[|command|which|type|date|pwd|for|case|esac|done|fi|\}|\)|EOF)$/
const KEYWORD = /^(if|then|else|elif|do|while|until|!|\{|\(|time|\w+\(\)\{?)$/
const WRAPPER = /^(sudo|doas|env|nohup|nice|ionice|stdbuf|setsid|exec|timeout|rtk|proxy|npx|bunx|xargs|uvx|flatpak-spawn|script)$/
const READER = /^(cat|bat|head|tail|less|more|nl|tac|xxd|hexdump|od|strings|file|stat|wc|jq|yq|awk|cut|sort|uniq|column|tr|diff|cmp|realpath|readlink|basename|dirname|sed|tee|comm|fold|paste)$/
const SEARCHER = /^(rg|grep|egrep|fgrep|ag|ack|fd|fdfind|find|ls|eza|tree|locate|du)$/
const TEST = /^(pytest|vitest|jest|mocha|ava|playwright|ctest|tox|nox|rspec|phpunit|bats)$/
const BUILD = /^(make|gmake|ninja|cmake|meson|tsc|tsgo|webpack|rollup|esbuild|vite|gcc|g\+\+|clang|clang\+\+|clang-cl|cl|lld-link|ld|rustc|javac|gradle|gradlew|mvn|msbuild|makepkg|xcodebuild|zig|turbo|nx)$/
const PACKAGE_MANAGER = /^(npm|pnpm|yarn|bun|pip|pip3|uv|poetry|pipx|cargo|go|deno|dotnet|gem|bundle|brew|apt|apt-get|pacman|paru|yay|dnf|flatpak|composer|conda|mamba)$/
const GIT_SUBCOMMAND = /^(add|am|apply|archive|bisect|blame|branch|cat-file|checkout|cherry-pick|clean|clone|commit|diff|fetch|grep|init|log|ls-files|ls-remote|ls-tree|merge|mv|pull|push|rebase|reflog|remote|reset|restore|rev-list|rev-parse|revert|rm|show|stash|status|submodule|switch|tag|worktree)$/
/** Programs whose own name may be shown. Everything else could be a misread word, so it stays unnamed. */
const NAMED_PROGRAM = /^(python3?|node|bun|deno|ruby|perl|php|ssh|scp|rsync|docker|podman|kubectl|systemctl|journalctl|curl|wget|sqlite3|psql|ffmpeg|magick|convert|wine|hyprctl|grim|tmux|claude|codex|agy|gh|objdump|nm|readelf|gdb|cp|mv|rm|ln|chmod|kill|pkill|ps|ss|tar|zip|unzip|7z|sha256sum|md5sum|nvidia-smi|nmcli|qm|pct|pvesh|t3|terraform|ansible|npm|pnpm|yarn|uv|cargo|go)$/
const KNOWN_PROGRAMS = [NOISE, READER, SEARCHER, TEST, BUILD, PACKAGE_MANAGER, NAMED_PROGRAM, /^(git|apply_patch|patch)$/]
const PRIORITY = ['read', 'image', 'skill', 'search', 'command', 'web', 'write', 'edit', 'git', 'issue', 'pr', 'install', 'build', 'test']

function stripPrefixes(words) {
  let rest = words
  for (;;) {
    const head = rest[0]?.replace(/^\(+/, '')
    if (head === undefined) return []
    if (head === '' || KEYWORD.test(head) || /^\w+\+?=/.test(head)) rest = rest.slice(1)
    else if (WRAPPER.test(baseName(head)) && rest.length > 1) {
      rest = rest.slice(1)
      while (rest.length > 1 && /^(-|\d+[smhd]?$)/.test(rest[0])) rest = rest.slice(1)
    } else return [head, ...rest.slice(1)]
  }
}

/** The script a shell or ssh was asked to run, or null when this is an ordinary command. */
function nestedScript(program, args) {
  if (/^(ba|z|da|fi)?sh$/.test(program)) {
    const flag = args.findIndex(a => /^-\w*c$/.test(a))
    return flag >= 0 ? args[flag + 1] ?? null : null
  }
  if (KNOWN_PROGRAMS.some(re => re.test(program)) && program !== 'ssh') return null
  // ssh, or a wrapper of the user's own around a remote shell or a queue
  const shell = args.findIndex(a => /^((ba|z|da)?sh)$/.test(baseName(a)))
  if (shell >= 0) return nestedScript(baseName(args[shell]), args.slice(shell + 1))
  return /\s/.test(args.at(-1) ?? '') ? args.at(-1) : null
}

function classifySimple(words, depth) {
  const [head, ...args] = stripPrefixes(words)
  if (!head) return null
  const program = baseName(head)
  const unredirected = args.filter((a, i) => !/^\d?[<>]/.test(a) && !/^\d?[<>]/.test(args[i - 1] ?? ''))
  const nested = depth < 3 ? nestedScript(program, unredirected) : null
  if (nested) return classifyScript(nested, depth + 1)

  const redirect = args.findIndex(a => /^1?>>?$/.test(a))
  const target = redirect >= 0 && !/^(\/dev\/|&)/.test(args[redirect + 1] ?? '&') ? args[redirect + 1] : null
  if (target && /^(cat|echo|printf)$/.test(program)) return { action: 'write', detail: safeFile(target) }
  if (NOISE.test(program)) return null

  const plain = unredirected.filter(a => !a.startsWith('-'))
  const sub = plain[0] ?? ''
  if (program === 'tee' && plain[0]) return { action: 'write', detail: safeFile(plain[0]) }
  if (/^(sed|perl)$/.test(program) && args.some(a => /^(-\w*i|--in-place)/.test(a))) return { action: 'edit', detail: safeFile(plain.at(-1) ?? '') }
  if (/^(apply_patch|patch)$/.test(program)) return { action: 'edit', detail: null }
  if (program === 'git') {
    const verb = args.find(a => GIT_SUBCOMMAND.test(a))
    if (verb === 'grep') return { action: 'search', detail: null }
    return { action: 'git', detail: verb ? `git ${verb}` : null }
  }
  if (program === 'gh') {
    if (/^(pr|run|workflow)$/.test(sub)) return { action: 'pr', detail: null }
    return sub === 'issue' ? { action: 'issue', detail: null } : { action: 'command', detail: 'gh' }
  }
  if (TEST.test(program)) return { action: 'test', detail: program }
  if (BUILD.test(program)) return /^(test|check)$/.test(sub) ? { action: 'test', detail: `${program} ${sub}` } : { action: 'build', detail: program }
  if (PACKAGE_MANAGER.test(program)) {
    const verb = sub === 'run' || sub === 'exec' || sub === 'x' ? plain[1] ?? '' : sub
    if (/^(test|t|check|e2e|vet)\b/.test(verb) || TEST.test(verb)) return { action: 'test', detail: `${program} ${safeWord(verb) ?? 'test'}` }
    if (/^(build|compile|bundle|typecheck|tsc|publish)\b/.test(verb)) return { action: 'build', detail: `${program} ${safeWord(verb) ?? 'build'}` }
    if (/^(install|i|ci|add|sync|get|remove|uninstall|upgrade|update|fetch)$/.test(verb) || /^-S/.test(args[0] ?? '')) return { action: 'install', detail: program }
  }
  if (/^(node|python3?|bun|deno|php|ruby)$/.test(program)) {
    if (args.includes('--test') || args.some((a, i) => args[i - 1] === '-m' && /^(pytest|unittest)$/.test(a))) return { action: 'test', detail: program }
    if (args[0] === '-m' && args[1] === 'pip') return { action: 'install', detail: 'pip' }
    const script = plain.find(a => /\.(py|m?js|cjs|ts|rb|php)$/.test(a))
    if (script && /(^test[_-]|[._-]test\.|^run_tests)/.test(baseName(script))) return { action: 'test', detail: safeFile(script) }
    return { action: 'command', detail: (script && safeFile(script)) || program }
  }
  if (/^(curl|wget)$/.test(program)) return { action: 'web', detail: null }
  if (SEARCHER.test(program)) return { action: 'search', detail: null }
  if (READER.test(program)) {
    const files = plain.filter(safeFile)
    return files.length > 0 ? readFile(files.at(-1)) : { action: 'read', detail: null }
  }
  return { action: 'command', detail: NAMED_PROGRAM.test(program) ? program : /\.(sh|py|m?js)$/.test(program) ? safeFile(program) : null }
}

/** Heredoc text is data, except when it is what a shell is told to run. */
function dropHeredocs(script) {
  return script.replace(HEREDOC, (_, _quote, _tag, rest, body, at) => {
    const command = script.slice(script.lastIndexOf('\n', at) + 1, at)
    return /(?<![\w.])(ba|z|da)?sh\b[^|;&]*$/.test(command) ? ` ${rest}\n${body ?? ''}` : ` ${rest} `
  })
}

const rank = found => PRIORITY.indexOf(found.action)

/** Reading into a pipe only counts as reading when nothing further down does real work. */
function classifyPipeline(commands, depth) {
  const found = commands.map(words => classifySimple(words, depth)).filter(Boolean)
  const first = found[0]
  if (!first || rank(first) > PRIORITY.indexOf('search')) return first ?? null
  return found.find(f => rank(f) > PRIORITY.indexOf('search')) ?? first
}

function classifyScript(script, depth) {
  const found = parseShell(dropHeredocs(script))
    .map(commands => classifyPipeline(commands, depth))
    .filter(Boolean)
  return found.reduce((best, f) => (best === null || rank(f) > rank(best) ? f : best), null)
}

export function classifyCommand(input) {
  let script = String(input ?? '')
  if (script.startsWith('"')) {
    try {
      script = String(JSON.parse(script))
    } catch {}
  }
  return classifyScript(script.slice(0, 20_000), 0) ?? { action: 'command', detail: null }
}

/**
 * What a turn item shows Clawd doing, or null for bookkeeping that is nobody's action.
 * item = { type, status, toolName, input, fileName, operation }
 */
export function classifyItem(item) {
  switch (item.type) {
    case 'command_execution':
      return classifyCommand(item.input)
    case 'dynamic_tool':
      return isLookTool(item.toolName) ? null : classifyTool(item.toolName, item.input)
    case 'file_change':
      return { action: item.operation === 'create' ? 'write' : 'edit', detail: safeFile(item.fileName ?? '') }
    case 'approval_request':
    case 'link_request':
    case 'handoff_request':
      return { action: 'approval', detail: null }
    case 'user_input_request':
      return { action: 'question', detail: null }
    case 'secret_request':
      return { action: 'secret', detail: null }
    case 'compaction':
      return { action: 'compact', detail: null }
    case 'file_search':
      return { action: 'search', detail: null }
    case 'web_search':
      return { action: 'web', detail: null }
    case 'subagent':
      return { action: 'delegate', detail: null }
    case 'proposed_plan':
      return { action: 'plan', detail: null }
    case 'todo_list':
      return { action: 'todo', detail: null }
    case 'assistant_message':
      return { action: 'reply', detail: null }
    case 'handoff':
      return { action: 'handoff', detail: null }
    case 'checkpoint':
      return { action: 'checkpoint', detail: null }
    case 'error':
      return { action: 'error', detail: null }
    default:
      return null
  }
}

/** What the providers write when a safeguard, and not a fault or a limit, ends a turn. */
const REFUSAL = /safeguards? flagged|\/legal\/aup|flagged for possible|content filter|(refused|declined) this request/i

/** failure = the `failure` of a failed turn item. A plain "I can't help with that" is an ordinary message and has none. */
export function isRefusal(failure) {
  if (!failure || failure.class === 'usage_limit') return false
  return failure.code === 'cyberPolicy' || REFUSAL.test(failure.message ?? '')
}

const DETAIL_LABELS = {
  read: d => `Reading ${d}`,
  skill: d => `Reading the ${d} skill`,
  search: d => `Searching ${d}`,
  edit: d => `Editing ${d}`,
  write: d => `Writing ${d}`,
  command: d => `Running ${d}`,
  test: d => `Testing with ${d}`,
  build: d => `Building with ${d}`,
  install: d => `Installing with ${d}`,
  git: d => `Running ${d}`,
  image: d => `Looking at ${d}`,
  preview: d => `Showing ${d}`,
}

export function actionLabel(action, detail) {
  return detail && DETAIL_LABELS[action] ? DETAIL_LABELS[action](detail) : ACTIONS[action].label
}
