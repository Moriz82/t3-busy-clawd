import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** The T3 Code desktop app on this computer: whether it is open, where its files are, and which interface it shows. */

const isWindows = process.platform === 'win32'
const isMac = process.platform === 'darwin'

/** Where the app keeps its window's data. The lock in it is there only while the app is open. */
export function t3ProfileDir({ home = homedir() } = {}) {
  if (isWindows) return join(process.env.APPDATA || join(home, 'AppData', 'Roaming'), 't3code-v2')
  if (isMac) return join(home, 'Library', 'Application Support', 't3code-v2')
  return join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 't3code-v2')
}

/**
 * A number for the open app that is new each time it opens, or null. On Linux and macOS it is the process id, because the lock
 * is a link that names '<computer>-<pid>'. On Windows it is the time of the lock, a file that goes away with the app.
 */
export function runningT3(profileDir = t3ProfileDir()) {
  try {
    if (isWindows) return statSync(join(profileDir, 'lockfile')).mtimeMs
    const pid = Number(readlinkSync(join(profileDir, 'SingletonLock')).split('-').at(-1))
    process.kill(pid, 0)
    return pid
  } catch {
    return null
  }
}

/** Every folder in which an installer puts apps, and the archive in an app that has the interface in it. */
function installedAsars() {
  const env = process.env
  const places = isWindows
    ? [env.LOCALAPPDATA && join(env.LOCALAPPDATA, 'Programs'), env.ProgramFiles]
    : isMac
      ? ['/Applications', join(homedir(), 'Applications')]
      : ['/opt', '/usr/lib', '/usr/share']
  const inside = isWindows ? join('resources', 'server.asar') : isMac ? join('Contents', 'Resources', 'app.asar') : join('resources', 'app.asar')
  return places
    .filter(place => place && existsSync(place))
    .flatMap(place => readdirSync(place).filter(name => /t3/i.test(name)).map(name => join(place, name, inside)))
    .filter(existsSync)
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
}

/** The app's own files: those of the open app if the system tells, or else the newest installed one. An AppImage has files only while it is open. */
export function findT3Asar(running = runningT3()) {
  try {
    const program = !running || isWindows
      ? null
      : isMac
        ? execFileSync('ps', ['-o', 'comm=', '-p', String(running)], { encoding: 'utf8' }).trim()
        : realpathSync(`/proc/${running}/exe`)
    const asar = program && join(dirname(program), isMac ? '../Resources' : 'resources', 'app.asar')
    if (asar && existsSync(asar)) return asar
  } catch {}
  return installedAsars()[0] ?? null
}

const settingsPath = userdataDir => join(userdataDir, 'desktop-settings.json')

function readSettings(userdataDir) {
  const path = settingsPath(userdataDir)
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
}

function writeSettings(userdataDir, settings) {
  const path = settingsPath(userdataDir)
  mkdirSync(userdataDir, { recursive: true })
  writeFileSync(`${path}.t3bc`, JSON.stringify(settings))
  renameSync(`${path}.t3bc`, path)
}

/** The app compares the folder with its real path, and shows its own interface if they differ. */
const realPath = dir => (existsSync(dir) ? (isWindows ? realpathSync.native(dir) : realpathSync(dir)) : dir)

/** 'on' with our folder, 'other' with one the user picked, or 'off'. */
export function frontendState(userdataDir, dir) {
  const { customFrontend } = readSettings(userdataDir)
  if (!customFrontend) return 'off'
  return customFrontend.directory === realPath(dir) ? 'on' : 'other'
}

/** Only while the app is closed: an open one keeps its settings in memory and writes them over ours. Never replaces the user's own choice. */
export function turnOnFrontend(userdataDir, dir) {
  if (frontendState(userdataDir, dir) !== 'off') return
  writeSettings(userdataDir, { ...readSettings(userdataDir), customFrontend: { directory: realPath(dir) } })
}

export function turnOffFrontend(userdataDir, dir) {
  if (frontendState(userdataDir, dir) !== 'on') return
  const { customFrontend, ...rest } = readSettings(userdataDir)
  writeSettings(userdataDir, rest)
}
