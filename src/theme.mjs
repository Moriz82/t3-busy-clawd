import { THEME_PRESETS, loadBaseTheme } from './palettes.mjs'
import { FRAME_COLS, MAX_MINIS, SCENE_ROWS, SCENE_ROW_INDEX, renderMainSpriteSheet, renderMinisSpriteSheet, resolveWardrobe } from './sprites.mjs'
import { HEIGHT, HELPER_WIDTH, WIDTH } from './vendor-engine.mjs'

export const T3_THEME_CSS_MAX_CHARS = 100000
export const LIVE_MARKER_START = '/* t3-busy-clawd:live-start */'
export const LIVE_MARKER_END = '/* t3-busy-clawd:live-end */'

const ANCHOR = '[data-slot="composer-host"]>div:has([data-chat-composer-form])'
const PANES = ':is([data-workspace-area="conversation"],[data-side-chat-pane])'

function buildStateRule(paneCondition, rowId, durationMs, extraDecl = '') {
  const row = SCENE_ROW_INDEX[rowId]
  return `${PANES}${paneCondition} ${ANCHOR}::before{--t3bc-row:${row};--t3bc-dur:${durationMs}ms;${extraDecl}}`
}

/**
 * Generate the pure-CSS Busy Clawd layer for T3 Code.
 * Zero JavaScript required: reacts live via modern CSS :has() against T3 Code's timeline & composer DOM.
 */
export function buildBusyClawdCss({
  mainSheet,
  minisSheet,
  size = 100,
  position = 'right',
  showMinis = true,
  fx = 'none',
  liveOverride = null,
}) {
  const scaleFactor = Math.max(50, Math.min(200, Number(size) || 100)) / 100
  const clawdW = Math.round(((WIDTH * 4) / 3) * scaleFactor)
  const clawdH = Math.round(((HEIGHT * 4) / 3) * scaleFactor)
  const minisW = Math.round(((MAX_MINIS * HELPER_WIDTH * 4) / 3) * scaleFactor)

  const mainDataUri = `data:image/png;base64,${mainSheet.png.toString('base64')}`
  const minisDataUri = `data:image/png;base64,${minisSheet.png.toString('base64')}`

  const posRule =
    position === 'left'
      ? `left:14px;right:auto;`
      : position === 'center'
        ? `left:50%;right:auto;transform:translateX(-50%);`
        : `right:14px;left:auto;`

  const minisPosRule =
    position === 'left'
      ? `left:calc(14px + var(--t3bc-w));right:auto;`
      : position === 'center'
        ? `left:calc(50% - var(--t3bc-w) / 2 - var(--t3bc-mw));right:auto;`
        : `right:calc(14px + var(--t3bc-w));left:auto;`

  const fxFilter =
    fx === 'hacked'
      ? 'filter:drop-shadow(0 0 5px rgba(0,255,102,.32));'
      : fx === 'blue-team'
        ? 'filter:drop-shadow(0 0 4px rgba(56,189,248,.22));'
        : fx === 'red-team'
          ? 'filter:drop-shadow(0 0 4px rgba(244,63,94,.24));'
          : ''

  const mainAnim =
    fx === 'hacked'
      ? `t3bc-step var(--t3bc-dur) steps(${FRAME_COLS},end) infinite,t3bc-glitch 5.5s steps(1,end) infinite`
      : `t3bc-step var(--t3bc-dur) steps(${FRAME_COLS},end) infinite`

  const lines = [
    `/* t3-busy-clawd: pixel-art Clawd perched on T3 Code's message box (from samyin999/busy-clawd, MIT) */`,
    `:root{--t3bc-w:${clawdW}px;--t3bc-h:${clawdH}px;--t3bc-mw:${minisW}px;--t3bc-cols:${FRAME_COLS};--t3bc-rows:${SCENE_ROWS.length};--t3bc-mrows:${MAX_MINIS};--t3bc-row:0;--t3bc-dur:3200ms;--t3bc-mrow:0;--t3bc-minis:0}`,
    `@keyframes t3bc-step{from{background-position-x:0}to{background-position-x:calc(var(--t3bc-w) * var(--t3bc-cols) * -1)}}`,
    `@keyframes t3bc-mstep{from{background-position-x:0}to{background-position-x:calc(var(--t3bc-mw) * var(--t3bc-cols) * -1)}}`,
    ...(fx === 'hacked'
      ? [
          `@keyframes t3bc-glitch{0%,93%,100%{transform:translate3d(0,0,0);filter:drop-shadow(0 0 5px rgba(0,255,102,.32))}94%{transform:translate3d(-2px,0,0);filter:drop-shadow(-2px 0 0 rgba(0,255,220,.75)) drop-shadow(2px 0 0 rgba(255,0,153,.7))}96%{transform:translate3d(2px,0,0);filter:drop-shadow(2px 0 0 rgba(0,255,102,.85))}98%{transform:translate3d(-1px,0,0);filter:drop-shadow(0 0 7px rgba(0,255,102,.48))}}`,
        ]
      : []),
    /* Ensure composer host and immediate wrapper never clip Clawd standing on top edge */
    `[data-slot="composer-host"],${ANCHOR},[data-chat-composer-form="true"]{overflow:visible!important}`,
    `${ANCHOR}{position:relative!important}`,
    /* Main Clawd sprite perched flush on top of the composer card */
    `${ANCHOR}::before{content:"";position:absolute;bottom:100%;${posRule}width:var(--t3bc-w);height:var(--t3bc-h);pointer-events:none;z-index:30;image-rendering:pixelated;image-rendering:crisp-edges;background-image:url("${mainDataUri}");background-repeat:no-repeat;background-size:calc(var(--t3bc-w) * var(--t3bc-cols)) calc(var(--t3bc-h) * var(--t3bc-rows));background-position-y:calc(var(--t3bc-h) * var(--t3bc-row) * -1);${fxFilter}animation:${mainAnim};will-change:background-position}`,
  ]

  if (showMinis) {
    lines.push(
      /* Helper mini Clawds to Clawd's left, revealed when subagents are active */
      `${ANCHOR}::after{content:"";position:absolute;bottom:100%;${minisPosRule}width:var(--t3bc-mw);height:var(--t3bc-h);pointer-events:none;z-index:29;image-rendering:pixelated;image-rendering:crisp-edges;background-image:url("${minisDataUri}");background-repeat:no-repeat;background-size:calc(var(--t3bc-mw) * var(--t3bc-cols)) calc(var(--t3bc-h) * var(--t3bc-mrows));background-position-y:calc(var(--t3bc-h) * var(--t3bc-mrow) * -1);${fxFilter}animation:t3bc-mstep 2400ms steps(${FRAME_COLS},end) infinite;opacity:var(--t3bc-minis);transition:opacity 180ms ease-out;will-change:background-position,opacity}`,
    )
  }

  /* ---- Live DOM State Reactivity (lowest to highest priority) ---- */
  const WORKING = `:has([data-timeline-row-kind="working"],[data-chat-composer-form] button[aria-label="Stop generation"],[data-chat-composer-form] button[aria-label="Stopping"])`

  lines.push(buildStateRule(WORKING, 'think', 2400))
  lines.push(
    buildStateRule(
      `${WORKING}:has([data-timeline-row-kind="message"][data-message-role="assistant"]:last-child)`,
      'reply',
      2400,
    ),
  )
  lines.push(buildStateRule(':has([data-timeline-row-kind="thinking"])', 'think', 2400))
  lines.push(buildStateRule(`${WORKING}:has([data-timeline-row-kind="proposed-plan"])`, 'plan', 2600))

  const LIVE_ROW = ':is([data-timeline-row-kind="work-live"],[data-timeline-row-kind="work"]:has(.live-tool-shine))'
  lines.push(
    buildStateRule(`${WORKING}:has(${LIVE_ROW} svg.lucide-brain)`, 'think', 2400),
    buildStateRule(`${WORKING}:has(${LIVE_ROW} :is(svg.lucide-eye,svg.lucide-search))`, 'read', 2400),
    buildStateRule(`${WORKING}:has(${LIVE_ROW} svg.lucide-globe)`, 'web', 2400),
    buildStateRule(`${WORKING}:has(${LIVE_ROW} :is(svg.lucide-square-pen,svg.lucide-code))`, 'code', 2400),
    buildStateRule(`${WORKING}:has(${LIVE_ROW} svg.lucide-terminal)`, 'command', 2400),
    buildStateRule(`${WORKING}:has(${LIVE_ROW} :is(svg:not(.lucide),svg.lucide-smartphone))`, 'mouse', 2400),
    buildStateRule(`${WORKING}:has(${LIVE_ROW} svg.lucide-bot)`, 'team', 2400),
  )

  lines.push(
    buildStateRule(
      `${WORKING}:has([data-timeline-row-kind="work"]:last-of-type [data-v2-item-type="file_search"])`,
      'read',
      2400,
    ),
    buildStateRule(
      `${WORKING}:has([data-timeline-row-kind="work"]:last-of-type [data-v2-item-type="web_search"])`,
      'web',
      2400,
    ),
    buildStateRule(
      `${WORKING}:has([data-timeline-row-kind="work"]:last-of-type [data-v2-item-type="file_change"])`,
      'code',
      2400,
    ),
    buildStateRule(
      `${WORKING}:has([data-timeline-row-kind="work"]:last-of-type [data-v2-item-type="command_execution"])`,
      'command',
      2400,
    ),
  )

  if (showMinis) {
    lines.push(
      `${PANES}${WORKING}:has([data-v2-item-type="subagent"],[data-subagent-panel-row],[data-timeline-row-kind="work-live"] svg.lucide-bot) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:0}`,
      `${PANES}${WORKING}:has([data-subagent-panel-row] ~ [data-subagent-panel-row],[data-v2-item-type="subagent"] ~ [data-v2-item-type="subagent"]) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:1}`,
      `${PANES}${WORKING}:has([data-subagent-panel-row] ~ [data-subagent-panel-row] ~ [data-subagent-panel-row]) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:2}`,
    )
  }

  lines.push(
    buildStateRule(
      `${WORKING}:has([data-timeline-row-kind="context-compaction"]:last-child,[data-timeline-row-kind="working"] .live-tool-shine)`,
      'compact',
      2800,
    ),
  )

  lines.push(
    buildStateRule(
      ':has([data-pending-user-input-options],[data-composer-banner-stack] [data-v2-item-type="approval_request"],[data-composer-banner-stack] [data-v2-item-type="user_input_request"],[data-v2-item-type="approval_request"] button:not(:disabled))',
      'shielded',
      2600,
    ),
  )

  lines.push(
    buildStateRule(
      `${WORKING}:has([data-timeline-row-kind="work-live"] svg.lucide-circle-alert,[data-timeline-row-kind="work"]:last-of-type [data-v2-item-type="error"])`,
      'stuck',
      2200,
    ),
  )

  lines.push(
    `@media (prefers-reduced-motion:reduce){${ANCHOR}::before,${ANCHOR}::after{animation:none!important}}`,
  )

  lines.push(formatLiveOverrideBlock(liveOverride))

  return lines.join('\n')
}

export function formatLiveOverrideBlock(liveOverride) {
  if (!liveOverride || !liveOverride.scene) {
    return `${LIVE_MARKER_START}\n${LIVE_MARKER_END}`
  }
  const row = SCENE_ROW_INDEX[liveOverride.scene] ?? 0
  const meta = SCENE_ROWS[row]
  const dur = liveOverride.durationMs ?? meta.durationMs
  const minisCount = Math.max(0, Math.min(MAX_MINIS, Number(liveOverride.minis) || 0))
  const rules = [
    `${ANCHOR}::before{--t3bc-row:${row}!important;--t3bc-dur:${dur}ms!important}`,
  ]
  if (minisCount > 0) {
    rules.push(`${ANCHOR}::after{--t3bc-minis:1!important;--t3bc-mrow:${minisCount - 1}!important}`)
  } else if (liveOverride.minis === 0) {
    rules.push(`${ANCHOR}::after{--t3bc-minis:0!important}`)
  }
  return `${LIVE_MARKER_START}\n${rules.join('\n')}\n${LIVE_MARKER_END}`
}

/**
 * Surgically update only the live-daemon override block inside an existing theme JSON object.
 */
export function patchThemeLiveOverride(themeObj, liveOverride) {
  const css = typeof themeObj.css === 'string' ? themeObj.css : ''
  const block = formatLiveOverrideBlock(liveOverride)
  const startIdx = css.indexOf(LIVE_MARKER_START)
  const endIdx = css.indexOf(LIVE_MARKER_END)
  let nextCss
  if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
    nextCss = css.slice(0, startIdx) + block + css.slice(endIdx + LIVE_MARKER_END.length)
  } else {
    nextCss = css ? `${css}\n${block}` : block
  }
  return { ...themeObj, css: nextCss }
}

/**
 * Build a complete T3 Code theme JSON object ready for `t3 theme set` or drag-and-drop import.
 */
export function buildTheme(options = {}) {
  let presetDefaults = {}
  if (options.preset) {
    const found = THEME_PRESETS[options.preset]
    if (!found) {
      throw new Error(`Unknown preset "${options.preset}". Available: ${Object.keys(THEME_PRESETS).join(', ')}`)
    }
    presetDefaults = found
  }

  const name = options.name ?? presetDefaults.name ?? 'Busy Clawd'
  const base = options.base ?? presetDefaults.base ?? 't3-code'
  const computer = options.computer ?? presetDefaults.computer ?? 0
  const size = options.size ?? 100
  const position = options.position ?? 'right'
  const scale = options.scale
  const showMinis = options.showMinis ?? true
  const idle = options.idle ?? presetDefaults.idle ?? 'default'
  const fx = options.fx ?? presetDefaults.fx ?? (base === 'blue-team' || base === 'red-team' || base === 'hacked' ? base : 'none')
  const crew = options.crew ?? presetDefaults.crew
  const { hat, clothes, accessory, minis, liveOverride = null } = options

  const baseTheme = loadBaseTheme(base)
  const everyone = resolveWardrobe({ crew, hat, clothes, accessory, minis })

  const tryScales = scale === 1 || scale === 2 ? [scale] : [2, 1]
  let mainSheet
  let minisSheet
  let mergedCss
  let usedScale = tryScales[0]

  for (const candidateScale of tryScales) {
    mainSheet = renderMainSpriteSheet({ computer, everyone, scale: candidateScale, idle, fx })
    minisSheet = renderMinisSpriteSheet({ everyone, scale: candidateScale, fx })
    const clawdCss = buildBusyClawdCss({
      mainSheet,
      minisSheet,
      size,
      position,
      showMinis,
      fx,
      liveOverride,
    })
    mergedCss = baseTheme.css ? `${baseTheme.css}\n${clawdCss}` : clawdCss
    usedScale = candidateScale
    if (mergedCss.length <= T3_THEME_CSS_MAX_CHARS) break
  }

  if (mergedCss.length > T3_THEME_CSS_MAX_CHARS) {
    throw new Error(
      `Combined CSS is ${mergedCss.length} chars, exceeding T3 Code's ${T3_THEME_CSS_MAX_CHARS}-char limit. Try --scale 1, --no-minis, or a smaller base theme.`,
    )
  }

  const theme = {
    version: 1,
    name: String(name).slice(0, 48),
    appearance: baseTheme.appearance,
    ...(baseTheme.canvas ? { canvas: baseTheme.canvas } : {}),
    ...(baseTheme.accent ? { accent: baseTheme.accent } : {}),
    ...(baseTheme.colors ? { colors: baseTheme.colors } : {}),
    ...(baseTheme.variants ? { variants: baseTheme.variants } : {}),
    css: mergedCss,
  }

  return {
    theme,
    stats: {
      cssLength: mergedCss.length,
      cssLimit: T3_THEME_CSS_MAX_CHARS,
      mainPngBytes: mainSheet.png.length,
      minisPngBytes: minisSheet.png.length,
      jsonBytes: Buffer.byteLength(JSON.stringify(theme)),
      scale: usedScale,
      fx,
    },
    mainSheet,
    minisSheet,
  }
}
