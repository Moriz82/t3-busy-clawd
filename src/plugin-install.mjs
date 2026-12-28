import { chmodSync, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
export const HOOK_SCRIPT_PATH = resolve(__dirname, 't3-plugin-hook.cjs')
export const HOOK_MARKER = '# t3-busy-clawd-plugin-hook'

const SYSTEM_T3_BINS = [
  '/usr/bin/t3code-nightly',
  '/usr/bin/t3code',
  '/opt/t3code-nightly-bin/AppRun',
  '/opt/t3code-nightly-bin/t3code',
  '/Applications/T3 Code.app/Contents/MacOS/T3 Code',
  '/Applications/T3 Code (Nightly).app/Contents/MacOS/T3 Code (Nightly)',
]

const SYSTEM_DESKTOP_FILES = [
  '/usr/share/applications/t3code.desktop',
  '/usr/share/applications/t3code-nightly.desktop',
]

export function detectSystemT3Binary() {
  for (const candidate of SYSTEM_T3_BINS) {
    if (existsSync(candidate)) return candidate
  }
  return null
}

export function detectSystemDesktopFile() {
  for (const candidate of SYSTEM_DESKTOP_FILES) {
    if (existsSync(candidate)) return candidate
  }
  return null
}

export function getPluginInstallPaths({ home = homedir() } = {}) {
  return {
    hookScript: HOOK_SCRIPT_PATH,
    binDir: join(home, '.local', 'bin'),
    wrapperBin: join(home, '.local', 'bin', 't3code-nightly'),
    desktopDir: join(home, '.local', 'share', 'applications'),
    desktopOverride: join(home, '.local', 'share', 'applications', 't3code.desktop'),
  }
}

function isManagedFile(filePath) {
  if (!existsSync(filePath)) return false
  try {
    return readFileSync(filePath, 'utf8').includes(HOOK_MARKER)
  } catch {
    return false
  }
}

export function getPluginHookStatus({ home = homedir() } = {}) {
  const paths = getPluginInstallPaths({ home })
  const systemBin = detectSystemT3Binary()
  const systemDesktop = detectSystemDesktopFile()
  const wrapperInstalled = isManagedFile(paths.wrapperBin)
  const desktopInstalled = isManagedFile(paths.desktopOverride)
  const hookExists = existsSync(paths.hookScript)

  return {
    installed: wrapperInstalled && hookExists,
    wrapperInstalled,
    desktopInstalled,
    hookExists,
    systemBin,
    systemDesktop,
    paths,
    platform: process.platform,
    updateProof: true,
    patchesAppAsar: false,
  }
}

function buildWrapperScript(systemBin, hookScript) {
  const escapedHook = hookScript.replace(/"/g, '\\"')
  const escapedBin = systemBin.replace(/"/g, '\\"')
  return [
    '#!/usr/bin/env bash',
    HOOK_MARKER,
    '# Update-proof Electron startup hook for t3-busy-clawd.',
    '# Never modifies T3 Code app.asar; survives T3 Code updates.',
    `HOOK="${escapedHook}"`,
    'if [ -f "$HOOK" ]; then',
    '  export T3_BUSY_CLAWD_HOOK="$HOOK"',
    '  case " ${NODE_OPTIONS:-} " in',
    '    *"--require=$HOOK"*|*"--require $HOOK"*) ;;',
    '    *) export NODE_OPTIONS="--require=$HOOK${NODE_OPTIONS:+ $NODE_OPTIONS}" ;;',
    '  esac',
    'fi',
    `exec "${escapedBin}" "$@"`,
    '',
  ].join('\n')
}

function buildDesktopEntry(systemDesktopPath, wrapperBin) {
  let content = ''
  if (systemDesktopPath && existsSync(systemDesktopPath)) {
    content = readFileSync(systemDesktopPath, 'utf8')
    const lines = content.split(/\r?\n/).map(line => {
      if (line.startsWith('Exec=')) {
        const suffix = line.includes('%U') ? ' %U' : line.includes('%u') ? ' %u' : ''
        return `Exec="${wrapperBin}"${suffix}`
      }
      if (line.startsWith('TryExec=')) {
        return `TryExec=${wrapperBin}`
      }
      return line
    })
    return `${HOOK_MARKER}\n${lines.join('\n').trim()}\n`
  }
  return [
    HOOK_MARKER,
    '[Desktop Entry]',
    'Name=T3 Code Nightly',
    'Comment=Desktop control surface for local coding agents (with Busy Clawd plugin)',
    `Exec="${wrapperBin}" %U`,
    `TryExec=${wrapperBin}`,
    'Terminal=false',
    'Type=Application',
    'Icon=t3code-nightly',
    'StartupWMClass=com.t3tools.T3Code',
    'Categories=Development;',
    'MimeType=x-scheme-handler/t3code;',
    '',
  ].join('\n')
}

/**
 * Install the user-level update-proof Electron startup hook (~/.local/bin + ~/.local/share/applications).
 * Never modifies app.asar or system directories.
 */
export function installPluginHook({ home = homedir(), systemBin: overrideBin } = {}) {
  const paths = getPluginInstallPaths({ home })
  if (!existsSync(paths.hookScript)) {
    throw new Error(`Plugin hook script missing at ${paths.hookScript}`)
  }
  const systemBin = overrideBin || detectSystemT3Binary()
  if (!systemBin) {
    throw new Error(
      'Could not locate T3 Code binary automatically. Pass --t3-bin <path> or use "t3-busy-clawd launch --t3-bin <path>".',
    )
  }

  mkdirSync(paths.binDir, { recursive: true })
  if (existsSync(paths.wrapperBin) && !isManagedFile(paths.wrapperBin)) {
    throw new Error(`Refusing to overwrite unmanaged file at ${paths.wrapperBin}`)
  }
  writeFileSync(paths.wrapperBin, buildWrapperScript(systemBin, paths.hookScript), 'utf8')
  chmodSync(paths.wrapperBin, 0o755)

  let desktopWritten = false
  if (process.platform === 'linux') {
    mkdirSync(paths.desktopDir, { recursive: true })
    if (!existsSync(paths.desktopOverride) || isManagedFile(paths.desktopOverride)) {
      const systemDesktop = detectSystemDesktopFile()
      writeFileSync(paths.desktopOverride, buildDesktopEntry(systemDesktop, paths.wrapperBin), 'utf8')
      desktopWritten = true
    }
  }

  return {
    ok: true,
    wrapperBin: paths.wrapperBin,
    desktopOverride: desktopWritten ? paths.desktopOverride : null,
    systemBin,
    hookScript: paths.hookScript,
    status: getPluginHookStatus({ home }),
  }
}

/**
 * Cleanly uninstall only files created by t3-busy-clawd (verified by HOOK_MARKER).
 */
export function uninstallPluginHook({ home = homedir() } = {}) {
  const paths = getPluginInstallPaths({ home })
  const removed = []
  if (isManagedFile(paths.wrapperBin)) {
    unlinkSync(paths.wrapperBin)
    removed.push(paths.wrapperBin)
  }
  if (isManagedFile(paths.desktopOverride)) {
    unlinkSync(paths.desktopOverride)
    removed.push(paths.desktopOverride)
  }
  return {
    ok: true,
    removed,
    status: getPluginHookStatus({ home }),
  }
}

/**
 * Directly launch T3 Code with the Busy Clawd Electron startup hook attached (cross-platform).
 */
export function launchT3WithPlugin({ systemBin: overrideBin, extraArgs = [] } = {}) {
  const systemBin = overrideBin || detectSystemT3Binary()
  if (!systemBin) {
    throw new Error('Could not locate T3 Code binary. Pass --t3-bin <path>.')
  }
  const existing = process.env.NODE_OPTIONS || ''
  const reqFlag = `--require=${HOOK_SCRIPT_PATH}`
  const nodeOptions = existing.includes(HOOK_SCRIPT_PATH) ? existing : `${reqFlag}${existing ? ` ${existing}` : ''}`
  const child = spawn(systemBin, extraArgs, {
    detached: true,
    stdio: 'ignore',
    env: {
      ...process.env,
      T3_BUSY_CLAWD_HOOK: HOOK_SCRIPT_PATH,
      NODE_OPTIONS: nodeOptions,
    },
  })
  child.unref()
  return { ok: true, pid: child.pid, systemBin, hookScript: HOOK_SCRIPT_PATH }
}
