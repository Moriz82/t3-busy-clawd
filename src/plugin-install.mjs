import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDefaultHotloadDir, refreshFrontend, stripFrontend, turnOnMarker } from './hotload-frontend.mjs'
import { findT3Asar, frontendState, runningT3, t3ProfileDir, turnOffFrontend, turnOnFrontend } from './t3-app.mjs'
import { resolveT3UserdataDir } from './watch.mjs'

const CLI = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 't3-busy-clawd.mjs')
const NAME = 't3-busy-clawd-bridge'
const LABEL = 'com.t3-busy-clawd.bridge'
const isMac = process.platform === 'darwin'

/** Settings of the terminal that a service does not get by itself. */
const passedOn = () => ['XDG_CONFIG_HOME', 'T3CODE_HOME'].filter(key => process.env[key]).map(key => [key, process.env[key]])

const unitDir = home => join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 'systemd', 'user')

/** The files that make the system start the bridge, as [path, text][]. */
export function serviceFiles({ home = homedir(), userdataDir = resolveT3UserdataDir() } = {}) {
  if (isMac) {
    const xml = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const env = passedOn().map(([key, value]) => `<key>${key}</key><string>${xml(value)}</string>`).join('')
    return [[
      join(home, 'Library', 'LaunchAgents', `${LABEL}.plist`),
      `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>${LABEL}</string>
<key>ProgramArguments</key><array>${[process.execPath, CLI, 'bridge'].map(arg => `<string>${xml(arg)}</string>`).join('')}</array>
<key>EnvironmentVariables</key><dict>${env}</dict>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><true/>
</dict></plist>
`,
    ]]
  }
  const plain = text => text.replace(/%/g, '%%')
  const quoted = text => `"${plain(text).replace(/[\\"]/g, '\\$&')}"`
  return [
    [
      join(unitDir(home), `${NAME}.service`),
      `[Unit]
Description=Busy Clawd bridge for T3 Code

[Service]
ExecStart=${[process.execPath, CLI].map(arg => quoted(arg).replace(/\$/g, '$$$$')).join(' ')} bridge
${passedOn().map(([key, value]) => `Environment=${quoted(`${key}=${value}`)}\n`).join('')}Restart=on-failure
RestartSec=2
`,
    ],
    [
      join(unitDir(home), `${NAME}.path`),
      `[Unit]
Description=Start the Busy Clawd bridge when T3 Code opens

[Path]
PathExists=${plain(join(t3ProfileDir({ home }), 'SingletonSocket'))}
PathChanged=${plain(join(userdataDir, 'server-runtime.json'))}

[Install]
WantedBy=default.target
`,
    ],
  ]
}

const run = (program, ...args) => execFileSync(program, args, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
const attempt = (...command) => {
  try {
    return run(...command)
  } catch {
    return null
  }
}

function startService(files) {
  if (isMac) {
    attempt('launchctl', 'bootout', `gui/${process.getuid()}/${LABEL}`)
    run('launchctl', 'bootstrap', `gui/${process.getuid()}`, files[0][0])
    return
  }
  // An older bridge can still run under this name.
  attempt('systemctl', '--user', 'stop', `${NAME}.path`, `${NAME}.service`)
  run('systemctl', '--user', 'daemon-reload')
  run('systemctl', '--user', 'enable', '--now', `${NAME}.path`)
}

function stopService() {
  if (isMac) attempt('launchctl', 'bootout', `gui/${process.getuid()}/${LABEL}`)
  else attempt('systemctl', '--user', 'disable', '--now', `${NAME}.path`, `${NAME}.service`)
}

/** Version 1.0 put a launcher here that T3 Code ignores. Only files with its mark in them go. */
function removeOldLauncher(home) {
  for (const path of [join(home, '.local', 'bin', 't3code-nightly'), join(home, '.local', 'share', 'applications', 't3code.desktop')]) {
    if (existsSync(path) && readFileSync(path, 'utf8').includes('# t3-busy-clawd-plugin-hook')) rmSync(path)
  }
}

function checkSystem() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major < 22 || (major === 22 && minor < 13)) throw new Error(`Node.js 22.13 or later is necessary. This is ${process.versions.node}.`)
  const isReady = isMac || (process.platform === 'linux' && attempt('systemctl', '--user', 'show-environment') !== null)
  if (!isReady) throw new Error('This command needs macOS, or Linux with systemd. For other systems, read "Install by hand" in the wiki.')
}

/** Everything in one step: the interface, T3 Code's setting for it, and a service for the bridge. T3 Code's own files stay as they are. */
export function installPlugin({ home = homedir(), baseDir, asarPath = findT3Asar() } = {}) {
  checkSystem()
  const userdataDir = resolveT3UserdataDir(baseDir)
  const dir = getDefaultHotloadDir()
  refreshFrontend({ asarPath, outDir: dir })
  if (runningT3() && frontendState(userdataDir, dir) === 'off') writeFileSync(turnOnMarker(), '')
  else turnOnFrontend(userdataDir, dir)

  const files = serviceFiles({ home, userdataDir })
  for (const [path, text] of files) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  }
  startService(files)
  removeOldLauncher(home)
  return pluginStatus({ home, baseDir })
}

export function uninstallPlugin({ home = homedir(), baseDir } = {}) {
  const userdataDir = resolveT3UserdataDir(baseDir)
  const dir = getDefaultHotloadDir()
  stopService()
  for (const [path] of serviceFiles({ home, userdataDir })) rmSync(path, { force: true })
  if (!isMac) attempt('systemctl', '--user', 'daemon-reload')
  rmSync(turnOnMarker(), { force: true })
  removeOldLauncher(home)

  const isShown = Boolean(runningT3()) && frontendState(userdataDir, dir) === 'on'
  if (isShown) stripFrontend(dir)
  else {
    turnOffFrontend(userdataDir, dir)
    rmSync(dir, { recursive: true, force: true })
  }
  return { ...pluginStatus({ home, baseDir }), isShown }
}

/** frontend: 'on', 'off', 'other' (the user picked another one) or 'next start'. */
export function pluginStatus({ home = homedir(), baseDir } = {}) {
  const dir = getDefaultHotloadDir()
  const files = serviceFiles({ home, userdataDir: resolveT3UserdataDir(baseDir) }).map(([path]) => path)
  const state = frontendState(resolveT3UserdataDir(baseDir), dir)
  return {
    installed: files.every(existsSync),
    frontend: state === 'off' && existsSync(turnOnMarker()) ? 'next start' : state,
    isT3Open: Boolean(runningT3()),
    dir,
    files,
  }
}
