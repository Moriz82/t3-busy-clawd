import { execFileSync, spawn } from 'node:child_process'
import { existsSync, realpathSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDefaultHotloadDir } from './hotload-frontend.mjs'
import { t3ProfileDir } from './t3-app.mjs'
import { resolveT3UserdataDir } from './watch.mjs'

/** How each system starts the bridge. Every service is { files: [path, text][], start(), stop() } and needs no administrator. */

const NAME = 't3-busy-clawd-bridge'
const LABEL = 'com.t3-busy-clawd.bridge'
const CLI = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 't3-busy-clawd.mjs')

const run = (program, ...args) => execFileSync(program, args, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
const attempt = (...command) => {
  try {
    return run(...command)
  } catch {
    return null
  }
}
const sleep = ms => new Promise(done => setTimeout(done, ms))

/** This Node.js by the name the terminal has for it. Its real path can have a version in it, and Homebrew removes that with an update. */
function nodePath() {
  const names = (process.env.PATH ?? '').split(delimiter).map(dir => join(dir, process.platform === 'win32' ? 'node.exe' : 'node'))
  return names.find(path => existsSync(path) && realpathSync(path) === realpathSync(process.execPath)) ?? process.execPath
}

/** Settings of the terminal that a service does not get by itself. */
const passedOn = () => ['XDG_CONFIG_HOME', 'T3CODE_HOME'].filter(key => process.env[key]).map(key => [key, process.env[key]])

/** The service manager starts the bridge when T3 Code opens. The bridge ends when T3 Code closes. */
function systemd({ home, userdataDir }) {
  const dir = join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 'systemd', 'user')
  const plain = text => text.replace(/%/g, '%%')
  const quoted = text => `"${plain(text).replace(/[\\"]/g, '\\$&')}"`
  const environment = passedOn().map(([key, value]) => `Environment=${quoted(`${key}=${value}`)}\n`).join('')
  return {
    files: [
      [
        join(dir, `${NAME}.service`),
        `[Unit]
Description=Busy Clawd bridge for T3 Code

[Service]
ExecStart=${[nodePath(), CLI].map(arg => quoted(arg).replace(/\$/g, '$$$$')).join(' ')} bridge
${environment}Restart=on-failure
RestartSec=2
`,
      ],
      [
        join(dir, `${NAME}.path`),
        `[Unit]
Description=Start the Busy Clawd bridge when T3 Code opens

[Path]
PathExists=${plain(join(t3ProfileDir({ home }), 'SingletonSocket'))}
PathChanged=${plain(join(userdataDir, 'server-runtime.json'))}

[Install]
WantedBy=default.target
`,
      ],
    ],
    start() {
      run('systemctl', '--user', 'daemon-reload')
      run('systemctl', '--user', 'enable', '--now', `${NAME}.path`)
    },
    stop() {
      // The second one is for a bridge from before this installer, which has the name but no files.
      attempt('systemctl', '--user', 'disable', '--now', `${NAME}.path`)
      attempt('systemctl', '--user', 'stop', `${NAME}.service`)
    },
  }
}

/** From here on the bridge is there from login on. When T3 Code closes, it ends and starts again, so an update of the plugin gets in. */
function launchd({ home }) {
  const xml = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const path = join(home, 'Library', 'LaunchAgents', `${LABEL}.plist`)
  const domain = `gui/${process.getuid?.()}`
  return {
    files: [
      [
        path,
        `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>${LABEL}</string>
<key>ProgramArguments</key><array>${[nodePath(), CLI, 'bridge'].map(arg => `<string>${xml(arg)}</string>`).join('')}</array>
<key>EnvironmentVariables</key><dict>${passedOn().map(([key, value]) => `<key>${key}</key><string>${xml(value)}</string>`).join('')}</dict>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><true/>
</dict></plist>
`,
      ],
    ],
    start: () => run('launchctl', 'bootstrap', domain, path),
    async stop() {
      if (attempt('launchctl', 'bootout', `${domain}/${LABEL}`) === null) return
      while (attempt('launchctl', 'print', `${domain}/${LABEL}`) !== null) await sleep(200)
    },
  }
}

/** Without a service manager, a small script does it: it starts the bridge again and again for as long as the script itself exists. */
const scriptPath = name => join(getDefaultHotloadDir(), '..', name)

function startScript(program, ...args) {
  spawn(program, args, { detached: true, stdio: 'ignore', windowsHide: true }).unref()
}

async function stopScript(path) {
  if (!existsSync(path)) return
  rmSync(path)
  // The bridge looks every second, and the script waits two seconds between bridges.
  await sleep(3500)
}

function autostart({ home }) {
  const script = scriptPath('start-bridge.sh')
  const quoted = text => `'${text.replace(/'/g, `'\\''`)}'`
  const entry = join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 'autostart', `${NAME}.desktop`)
  return {
    files: [
      [
        script,
        `#!/bin/sh
${passedOn().map(([key, value]) => `export ${key}=${quoted(value)}\n`).join('')}while [ -e ${quoted(script)} ]; do
  ${quoted(nodePath())} ${quoted(CLI)} bridge --while ${quoted(script)}
  [ ! -e ${quoted(script)} ] || sleep 2
done
`,
      ],
      [
        entry,
        `[Desktop Entry]
Type=Application
Name=Busy Clawd bridge for T3 Code
Exec=sh "${script.replace(/[\\"`$]/g, '\\\\$&').replace(/%/g, '%%')}"
NoDisplay=true
`,
      ],
    ],
    start: () => startScript('sh', script),
    stop: () => stopScript(script),
  }
}

const RUN_KEY = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'

/** Windows Script Host has no window of its own and can start Node.js without one. */
function windowsScript() {
  const script = scriptPath('start-bridge.js')
  // Only ASCII, because the script host does not read UTF-8.
  const text = value => JSON.stringify(value).replace(/[^\x20-\x7e]/g, ch => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`)
  const command = [nodePath(), CLI, 'bridge', '--while', script].map(arg => `"${arg}"`).join(' ')
  const host = ['//B', '//E:JScript', script]
  return {
    files: [
      [
        script,
        `// Starts the Busy Clawd bridge for T3 Code. "t3-busy-clawd uninstall-plugin" removes this file.
var shell = new ActiveXObject('WScript.Shell')
var files = new ActiveXObject('Scripting.FileSystemObject')
${passedOn().map(([key, value]) => `shell.Environment('Process')(${text(key)}) = ${text(value)}\n`).join('')}while (files.FileExists(WScript.ScriptFullName)) {
  shell.Run(${text(command)}, 0, true)
  if (files.FileExists(WScript.ScriptFullName)) WScript.Sleep(2000)
}
`,
      ],
    ],
    start() {
      run('reg', 'add', RUN_KEY, '/v', NAME, '/t', 'REG_SZ', '/d', `wscript.exe //B //E:JScript "${script}"`, '/f')
      startScript('wscript.exe', ...host)
    },
    async stop() {
      attempt('reg', 'delete', RUN_KEY, '/v', NAME, '/f')
      await stopScript(script)
    },
  }
}

/** macOS asks the user before a background program may read these, and a service that is refused fails without a word. */
export const isPrivateOnMac = (path, home = homedir()) =>
  ['/Volumes', ...['Desktop', 'Documents', 'Downloads', 'Library/Mobile Documents'].map(name => `${home}/${name}`)].some(dir => path.startsWith(`${dir}/`))

export function checkPlace() {
  if (process.platform !== 'darwin' || !isPrivateOnMac(realpathSync(CLI))) return
  throw new Error(`macOS does not let background programs read this folder. Move t3-busy-clawd to another place, for example ${homedir()}/t3-busy-clawd, and run the command there.`)
}

export function serviceKind() {
  if (process.platform === 'win32') return 'windows'
  if (process.platform === 'darwin') return 'launchd'
  return attempt('systemctl', '--user', 'show-environment') === null ? 'autostart' : 'systemd'
}

const KINDS = { systemd, launchd, autostart, windows: windowsScript }

export const bridgeService = ({ kind = serviceKind(), home = homedir(), userdataDir = resolveT3UserdataDir() } = {}) => KINDS[kind]({ home, userdataDir })
