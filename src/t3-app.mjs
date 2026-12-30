import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readlinkSync, realpathSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** The T3 Code desktop app on this computer: whether it is open, where its files are, and which interface it shows. */

/** Where the app keeps its window's data. The lock in it is there only while the app is open. */
export function t3ProfileDir({ home = homedir() } = {}) {
  if (process.platform === 'darwin') return join(home, 'Library', 'Application Support', 't3code-v2')
  return join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 't3code-v2')
}

/** The process id of the open app, or null. The lock is a link that names '<computer>-<pid>'. */
export function runningT3(profileDir = t3ProfileDir()) {
  try {
    const pid = Number(readlinkSync(join(profileDir, 'SingletonLock')).split('-').at(-1))
    process.kill(pid, 0)
    return pid
  } catch {
    return null
  }
}

const ASAR_CANDIDATES = [
  '/opt/t3code-nightly-bin/resources/app.asar',
  '/opt/t3code/resources/app.asar',
  '/usr/lib/t3code/resources/app.asar',
  '/Applications/T3 Code.app/Contents/Resources/app.asar',
  '/Applications/T3 Code (Nightly).app/Contents/Resources/app.asar',
]

/** The app's own files. The open app knows best: an AppImage has a new path each time. */
export function findT3Asar(pid = runningT3()) {
  const candidates = [...ASAR_CANDIDATES]
  try {
    if (pid && process.platform === 'linux') candidates.unshift(join(dirname(realpathSync(`/proc/${pid}/exe`)), 'resources', 'app.asar'))
    if (pid && process.platform === 'darwin') {
      const program = execFileSync('ps', ['-o', 'comm=', '-p', String(pid)], { encoding: 'utf8' }).trim()
      candidates.unshift(join(dirname(program), '..', 'Resources', 'app.asar'))
    }
  } catch {}
  return candidates.find(existsSync) ?? null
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
const realPath = dir => (existsSync(dir) ? realpathSync(dir) : dir)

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
