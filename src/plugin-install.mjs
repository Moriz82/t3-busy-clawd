import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { getDefaultHotloadDir, refreshFrontend, stripFrontend, turnOnMarker } from './hotload-frontend.mjs'
import { bridgeService, checkPlace } from './service.mjs'
import { findT3Asar, frontendState, runningT3, turnOffFrontend, turnOnFrontend } from './t3-app.mjs'
import { resolveT3UserdataDir } from './watch.mjs'

/** Version 1.0 put a launcher here that T3 Code ignores. Only files with its mark in them go. */
function removeOldLauncher() {
  for (const path of ['bin/t3code-nightly', 'share/applications/t3code.desktop'].map(name => join(homedir(), '.local', name))) {
    if (existsSync(path) && readFileSync(path, 'utf8').includes('# t3-busy-clawd-plugin-hook')) rmSync(path)
  }
}

/** Everything in one step: the interface, T3 Code's setting for it, and a service for the bridge. T3 Code's own files stay as they are. */
export async function installPlugin({ baseDir, asarPath = findT3Asar() } = {}) {
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major < 22 || (major === 22 && minor < 13)) throw new Error(`Node.js 22.13 or later is necessary. This is ${process.versions.node}.`)
  checkPlace()
  const userdataDir = resolveT3UserdataDir(baseDir)
  const dir = getDefaultHotloadDir()
  refreshFrontend({ asarPath, outDir: dir })
  if (runningT3() && frontendState(userdataDir, dir) === 'off') writeFileSync(turnOnMarker(), '')
  else turnOnFrontend(userdataDir, dir)

  const service = bridgeService({ userdataDir })
  await service.stop()
  for (const [path, text] of service.files) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  }
  service.start()
  removeOldLauncher()
  writeFileSync(installedMarker(), '')
  return pluginStatus({ baseDir })
}

export async function uninstallPlugin({ baseDir } = {}) {
  const userdataDir = resolveT3UserdataDir(baseDir)
  const dir = getDefaultHotloadDir()
  const service = bridgeService({ userdataDir })
  await service.stop()
  for (const [path] of service.files) rmSync(path, { force: true })
  rmSync(turnOnMarker(), { force: true })
  rmSync(installedMarker(), { force: true })
  removeOldLauncher()

  const isShown = Boolean(runningT3()) && frontendState(userdataDir, dir) === 'on'
  if (isShown) stripFrontend(dir)
  else {
    turnOffFrontend(userdataDir, dir)
    rmSync(dir, { recursive: true, force: true })
  }
  return { ...pluginStatus({ baseDir }), isShown }
}

const installedMarker = () => join(getDefaultHotloadDir(), '..', 'installed')

/** frontend: 'on', 'off', 'other' (the user picked another one) or 'next start'. */
export function pluginStatus({ baseDir } = {}) {
  const dir = getDefaultHotloadDir()
  const state = frontendState(resolveT3UserdataDir(baseDir), dir)
  return {
    installed: existsSync(installedMarker()),
    frontend: state === 'off' && existsSync(turnOnMarker()) ? 'next start' : state,
    isT3Open: Boolean(runningT3()),
    dir,
  }
}
