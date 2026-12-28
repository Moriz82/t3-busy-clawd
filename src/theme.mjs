import { THEME_PRESETS, loadBaseTheme } from './palettes.mjs'
import {
  FRAME_COLS,
  MAX_MINIS,
  MINIS_OVERFLOW_MODES,
  SCENE_ROWS,
  SCENE_ROW_INDEX,
  renderMainSpriteSheet,
  renderMinisSpriteSheet,
  resolveWardrobe,
} from './sprites.mjs'
import { HEIGHT, HELPER_WIDTH, WIDTH } from './vendor-engine.mjs'

export const T3_THEME_CSS_MAX_CHARS = 100000
export const LIVE_MARKER_START = '/* t3-busy-clawd:live-start */'
export const LIVE_MARKER_END = '/* t3-busy-clawd:live-end */'

const ANCHOR = '[data-slot="composer-host"]>div:has([data-chat-composer-form])'
const BADGE_ANCHOR = '[data-chat-composer-form="true"]::before'
const PANES = ':where([data-chat-canvas],[data-side-chat-pane])'
const PANEL_HOST = ':where(div:has(>[data-chat-column]))'
const MAX_CSS_SUBAGENT_COUNT = 12

const ACTIVE_SUB_ATTR = '[data-v2-item-type="subagent"]:is([aria-description="Running"],[aria-description="Waiting"],[aria-description="Queued"])'

function buildStateRule(paneCondition, rowId, durationMs, extraDecl = '') {
  const row = SCENE_ROW_INDEX[rowId]
  return `${PANES}:where(${paneCondition}) ${ANCHOR}::before{--t3bc-row:${row};--t3bc-dur:${durationMs}ms;${extraDecl}}`
}

function repeatSibling(first, step, count) {
  if (count <= 1) return first
  return first + Array(count - 1).fill(`~${step}`).join('')
}

function escapeCssString(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

function subagentCountSelectorInPane(count) {
  // Zero nested :has():
  // - inline timeline subagent cards carry aria-description directly on the sibling element
  // - expanded Background Work Details drawer renders <h3> + 1 child per active subagent inside section[aria-labelledby]
  const detailsItem = `[role="region"][aria-label="Background work"] section[aria-labelledby]>:nth-child(${count + 1})`
  if (count <= 1) {
    return `:has([data-v2-item-type="subagent"] .bg-info,${ACTIVE_SUB_ATTR},${detailsItem},[data-thread-now-line="true"] svg.lucide-circle-dashed)`
  }
  if (count <= 7) {
    return `:has(${repeatSibling(ACTIVE_SUB_ATTR, ACTIVE_SUB_ATTR, count)},${detailsItem})`
  }
  return `:has(${detailsItem})`
}

function subagentCountSelectorInPanel(count) {
  // Zero nested :has() — T3 Code sorts active subagents first (e.active ? -1 : 1) in thread-subagents-panel
  if (count <= 1) return `:has([data-testid="thread-subagents-panel"] .bg-info)`
  return `:has([data-testid="thread-subagents-panel"] [role="list"]>:nth-child(${count}) .bg-info)`
}

/**
 * Generate the pure-CSS Busy Clawd layer for T3 Code.
 * Zero JavaScript required: reacts live via modern CSS :has() against T3 Code's timeline,
 * composer, and right-hand subagents panel DOM.
 */
export function buildBusyClawdCss({
  mainSheet,
  minisSheet,
  size = 100,
  position = 'right',
  showMinis = true,
  maxMinis = MAX_MINIS,
  overflowMode = 'swarm',
  fx = 'none',
  liveOverride = null,
}) {
  const safeMaxMinis = Math.max(1, Math.min(MAX_MINIS, Number(maxMinis) || MAX_MINIS))
  const safeOverflow = MINIS_OVERFLOW_MODES.includes(overflowMode) ? overflowMode : 'swarm'
  const effectiveVisibleCap = safeOverflow === 'badge' ? 1 : safeMaxMinis
  const minisRows = minisSheet.rows ?? safeMaxMinis + 1
  const swarmRow = minisSheet.swarmRow ?? safeMaxMinis

  const scaleFactor = Math.max(50, Math.min(200, Number(size) || 100)) / 100
  const clawdW = Math.round(((WIDTH * 4) / 3) * scaleFactor)
  const clawdH = Math.round(((HEIGHT * 4) / 3) * scaleFactor)
  const minisW = Math.round(((minisSheet.frameWidth * 4) / 3) * scaleFactor)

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

  const badgePosRule =
    position === 'left'
      ? `left:calc(14px + var(--t3bc-w) + var(--t3bc-mw) + 6px);right:auto;`
      : position === 'center'
        ? `left:calc(50% - var(--t3bc-w) / 2 - var(--t3bc-mw) - 6px);right:auto;transform:translateX(-100%);`
        : `right:calc(14px + var(--t3bc-w) + var(--t3bc-mw) + 6px);left:auto;`

  const badgeThemeCss =
    fx === 'hacked'
      ? `background:rgba(3,14,6,.94);color:#00ff66;border:1px solid rgba(0,255,102,.55);box-shadow:0 0 8px rgba(0,255,102,.28);`
      : fx === 'blue-team'
        ? `background:rgba(7,16,32,.94);color:#38bdf8;border:1px solid rgba(56,189,248,.5);box-shadow:0 0 8px rgba(56,189,248,.24);`
        : fx === 'red-team'
          ? `background:rgba(22,7,13,.94);color:#fb7185;border:1px solid rgba(244,63,94,.5);box-shadow:0 0 8px rgba(244,63,94,.24);`
          : `background:color-mix(in srgb,var(--card,#111114) 94%,transparent);color:var(--foreground,#f4f4f6);border:1px solid color-mix(in srgb,var(--primary,#346bf1) 55%,var(--border,#2a2a32));box-shadow:0 2px 8px rgba(0,0,0,.35);`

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
    `:root{--t3bc-w:${clawdW}px;--t3bc-h:${clawdH}px;--t3bc-mw:${minisW}px;--t3bc-cols:${FRAME_COLS};--t3bc-rows:${SCENE_ROWS.length};--t3bc-mrows:${minisRows};--t3bc-row:0;--t3bc-dur:3200ms;--t3bc-mrow:0;--t3bc-minis:0;--t3bc-badge:0;--t3bc-badge-text:""}`,
    /* Auto-scale slightly inside narrow side-chat panes so Clawd + 4 minis + overflow badge never clip */
    `[data-side-chat-pane]{--t3bc-w:${Math.round(clawdW * 0.78)}px;--t3bc-h:${Math.round(clawdH * 0.78)}px;--t3bc-mw:${Math.round(minisW * 0.78)}px}`,
    `@keyframes t3bc-step{from{background-position-x:0}to{background-position-x:calc(var(--t3bc-w) * var(--t3bc-cols) * -1)}}`,
    `@keyframes t3bc-mstep{from{background-position-x:0}to{background-position-x:calc(var(--t3bc-mw) * var(--t3bc-cols) * -1)}}`,
    ...(fx === 'hacked'
      ? [
          `@keyframes t3bc-glitch{0%,93%,100%{transform:translate3d(0,0,0);filter:drop-shadow(0 0 5px rgba(0,255,102,.32))}94%{transform:translate3d(-2px,0,0);filter:drop-shadow(-2px 0 0 rgba(0,255,220,.75)) drop-shadow(2px 0 0 rgba(255,0,153,.7))}96%{transform:translate3d(2px,0,0);filter:drop-shadow(2px 0 0 rgba(0,255,102,.85))}98%{transform:translate3d(-1px,0,0);filter:drop-shadow(0 0 7px rgba(0,255,102,.48))}}`,
        ]
      : []),
    /* Ensure composer host and immediate wrapper never clip Clawd, minis, or overflow badge */
    `[data-slot="composer-host"],${ANCHOR},[data-chat-composer-form="true"]{overflow:visible!important}`,
    `${ANCHOR},[data-chat-composer-form="true"]{position:relative!important}`,
    /* Main Clawd sprite perched flush on top of the composer card */
    `${ANCHOR}::before{content:"";display:block;position:absolute;bottom:100%;${posRule}width:var(--t3bc-w);height:var(--t3bc-h);pointer-events:none;z-index:30;image-rendering:pixelated;image-rendering:crisp-edges;background-image:url("${mainDataUri}");background-repeat:no-repeat;background-size:calc(var(--t3bc-w) * var(--t3bc-cols)) calc(var(--t3bc-h) * var(--t3bc-rows));background-position-y:calc(var(--t3bc-h) * var(--t3bc-row) * -1);${fxFilter}animation:${mainAnim};will-change:background-position}`,
  ]

  if (showMinis) {
    lines.push(
      /* Helper mini Clawds beside Clawd (rows 0..maxMinis-1 = 1..maxMinis minis, row maxMinis = swarm squad with tiny laptop riders) */
      `${ANCHOR}::after{content:"";display:block;position:absolute;bottom:100%;${minisPosRule}width:var(--t3bc-mw);height:var(--t3bc-h);pointer-events:none;z-index:29;image-rendering:pixelated;image-rendering:crisp-edges;background-image:url("${minisDataUri}");background-repeat:no-repeat;background-size:calc(var(--t3bc-mw) * var(--t3bc-cols)) calc(var(--t3bc-h) * var(--t3bc-mrows));background-position-y:calc(var(--t3bc-h) * var(--t3bc-mrow) * -1);${fxFilter}animation:t3bc-mstep 2400ms steps(${FRAME_COLS},end) infinite;opacity:var(--t3bc-minis);transition:opacity 180ms ease-out;will-change:background-position,opacity}`,
      /* Compact overflow counter pill beside the mini squad when >maxMinis subagents are active */
      `${BADGE_ANCHOR}{content:var(--t3bc-badge-text);display:inline-flex;align-items:center;position:absolute;bottom:calc(100% + 7px);${badgePosRule}height:20px;padding:0 7px;border-radius:999px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;line-height:1;letter-spacing:.02em;white-space:nowrap;pointer-events:none;z-index:31;${badgeThemeCss}opacity:var(--t3bc-badge);transition:opacity 180ms ease-out}`,
    )
  }

  /* ---- Live DOM State Reactivity (strict lowest-to-highest priority via equal :where() specificity) ---- */
  const WORKING = `:has([data-timeline-row-kind="working"],[data-timeline-row-kind="thinking"],[data-timeline-row-kind="work-live"],[data-streaming],[data-v2-item-type="subagent"] .bg-info,[data-thread-now-line="true"] svg.lucide-circle-dashed,[data-thread-now-line="true"] svg.lucide-terminal,[data-chat-composer-form] button[aria-label="Stop generation"],[data-chat-composer-form] button[aria-label="Stopping"])`

  // 1. Base working fallback (any active run or active subagent in this chat pane)
  lines.push(buildStateRule(WORKING, 'think', 2400))

  // 1b. Right-hand subagents panel active (even if parent turn is waiting/idle between wakeups)
  lines.push(
    `${PANEL_HOST}:where(${subagentCountSelectorInPanel(1)})>:where([data-chat-column]) ${ANCHOR}::before{--t3bc-row:${SCENE_ROW_INDEX.team};--t3bc-dur:2400ms}`,
  )

  // 2. Live work row fallback (work-live only exists while isWorking=true; :last-child skips any prior muted thought)
  const LIVE_TOOL = '[data-timeline-row-kind="work-live"] button>:last-child'
  lines.push(
    buildStateRule(`:has(${LIVE_TOOL} svg.lucide-brain)`, 'think', 2400),
    buildStateRule(`:has(${LIVE_TOOL} :is(svg:not(.lucide),svg.lucide-smartphone))`, 'mouse', 2400),
    buildStateRule(`:has(${LIVE_TOOL} img)`, 'web', 2400),
    buildStateRule(`:has(${LIVE_TOOL} :is(svg.lucide-eye,svg.lucide-search))`, 'read', 2400),
    buildStateRule(`:has(${LIVE_TOOL} svg.lucide-globe)`, 'web', 2400),
    buildStateRule(`:has(${LIVE_TOOL} :is(svg.lucide-square-pen,svg.lucide-code-xml,svg.lucide-code))`, 'code', 2400),
    buildStateRule(`:has(${LIVE_TOOL} :is(svg.lucide-terminal,svg.lucide-wrench,svg.lucide-hammer,svg.lucide-zap),[data-thread-now-line="true"] svg.lucide-terminal)`, 'command', 2400),
    buildStateRule(`:has(${LIVE_TOOL} svg.lucide-list-todo)`, 'plan', 2600),
    buildStateRule(`:has(${LIVE_TOOL} svg.lucide-bot)`, 'team', 2400),
  )

  // 3. Active subagents working row, inline subagent cards, or "Waiting on N subagents" background footer line
  lines.push(
    buildStateRule(':has([data-timeline-row-kind="working"] button[aria-expanded],[data-v2-item-type="subagent"] .bg-info,[data-thread-now-line="true"] svg.lucide-circle-dashed)', 'team', 2400),
  )

  // 4. Explicit thinking / waiting-on-agents row
  lines.push(
    buildStateRule(':has([data-timeline-row-kind="thinking"])', 'think', 2400),
    buildStateRule(':has([data-timeline-row-kind="thinking"] svg.lucide-bot)', 'team', 2400),
  )

  // 4b. Swarm monitor mode (>effectiveVisibleCap active subagents in 'swarm' overflow mode)
  if (safeOverflow === 'swarm') {
    const swarmThreshold = effectiveVisibleCap + 1
    lines.push(
      buildStateRule(subagentCountSelectorInPane(swarmThreshold), 'swarm', 2200),
      `${PANEL_HOST}:where(${subagentCountSelectorInPanel(swarmThreshold)})>:where([data-chat-column]) ${ANCHOR}::before{--t3bc-row:${SCENE_ROW_INDEX.swarm};--t3bc-dur:2200ms}`,
    )
  }

  // 5. Actively streaming assistant reply (ChatMarkdown sets data-streaming only while streaming)
  lines.push(buildStateRule(':has([data-streaming])', 'reply', 2400))

  // 6. Actively executing tool call (.live-tool-shine is only rendered on in-progress tools; two sibling :has() avoids nested :has())
  const HAS_SHINE = ':has([data-timeline-row-kind="work-live"] .live-tool-shine)'
  lines.push(
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} svg.lucide-brain)`, 'think', 2400),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} :is(svg:not(.lucide),svg.lucide-smartphone))`, 'mouse', 2400),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} img)`, 'web', 2400),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} :is(svg.lucide-eye,svg.lucide-search))`, 'read', 2400),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} svg.lucide-globe)`, 'web', 2400),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} :is(svg.lucide-square-pen,svg.lucide-code-xml,svg.lucide-code))`, 'code', 2400),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} :is(svg.lucide-terminal,svg.lucide-wrench,svg.lucide-hammer,svg.lucide-zap))`, 'command', 2400),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} svg.lucide-list-todo)`, 'plan', 2600),
    buildStateRule(`${HAS_SHINE}:has(${LIVE_TOOL} svg.lucide-bot)`, 'team', 2400),
  )

  /* ---- Helper Minis & Overflow Badge (1..maxMinis individual minis, >maxMinis swarm squad + "+N" pill) ---- */
  if (showMinis) {
    const SUB_ANY_PANE = `:has([data-timeline-row-kind="working"] button[aria-expanded],[data-timeline-row-kind="thinking"] svg.lucide-bot,${LIVE_TOOL} svg.lucide-bot,[data-v2-item-type="subagent"] .bg-info,[data-thread-now-line="true"] svg.lucide-circle-dashed)`
    // 1 active subagent (any signal in pane or panel)
    lines.push(
      `${PANES}:where(${SUB_ANY_PANE}) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:0}`,
      `${PANEL_HOST}:where(${subagentCountSelectorInPanel(1)})>:where([data-chat-column]) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:0}`,
    )

    // Collapsed "Waiting on N subagents" (2+) footer bar omits the single-task elapsed timer (span.tabular-nums)
    const multiCollapsedRow = safeOverflow === 'badge' ? 0 : Math.min(safeMaxMinis - 1, 2)
    lines.push(
      `${PANES}:where(:has([data-thread-now-line="true"] svg.lucide-circle-dashed):not(:has([data-thread-now-line="true"] .tabular-nums))) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:${multiCollapsedRow}}`,
    )
    if (safeOverflow === 'badge') {
      lines.push(
        `${PANES}:where(:has([data-thread-now-line="true"] svg.lucide-circle-dashed):not(:has([data-thread-now-line="true"] .tabular-nums))) ${BADGE_ANCHOR}{--t3bc-badge:1;--t3bc-badge-text:"2+"}`,
      )
    }

    // Exact 2..MAX_CSS_SUBAGENT_COUNT active subagent tracking (inline cards, expanded Background Work Details, & right-hand panel)
    for (let n = 2; n <= MAX_CSS_SUBAGENT_COUNT; n++) {
      const paneCond = subagentCountSelectorInPane(n)
      const panelCond = subagentCountSelectorInPanel(n)
      const isOverflow = n > effectiveVisibleCap
      const targetRow = isOverflow
        ? safeOverflow === 'badge'
          ? 0
          : swarmRow
        : Math.min(safeMaxMinis - 1, n - 1)

      if (n <= effectiveVisibleCap || n === effectiveVisibleCap + 1) {
        lines.push(
          `${PANES}:where(${paneCond}) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:${targetRow}}`,
          `${PANEL_HOST}:where(${panelCond})>:where([data-chat-column]) ${ANCHOR}::after{--t3bc-minis:1;--t3bc-mrow:${targetRow}}`,
        )
      }

      if (isOverflow) {
        const extra = n - effectiveVisibleCap
        const label =
          safeOverflow === 'badge'
            ? n === MAX_CSS_SUBAGENT_COUNT
              ? `×${n}+`
              : `×${n}`
            : n === MAX_CSS_SUBAGENT_COUNT
              ? `+${extra}+`
              : `+${extra}`
        const q = escapeCssString(label)
        lines.push(
          `${PANES}:where(${paneCond}) ${BADGE_ANCHOR}{--t3bc-badge:1;--t3bc-badge-text:"${q}"}`,
          `${PANEL_HOST}:where(${panelCond})>:where([data-chat-column]) ${BADGE_ANCHOR}{--t3bc-badge:1;--t3bc-badge-text:"${q}"}`,
        )
      }
    }
  }

  // 7. Actively compacting context or preparing worktree (.live-activity-focus is only rendered while active)
  lines.push(
    buildStateRule(
      ':has([data-timeline-row-kind="context-compaction"] .live-activity-focus,[data-timeline-row-kind="working"] .live-activity-focus)',
      'compact',
      2800,
    ),
  )

  // 8. Live failed tool call (stuck)
  lines.push(
    buildStateRule(
      `:has(${LIVE_TOOL} svg.lucide-circle-alert,[data-timeline-row-kind="work-live"] [aria-label="Tool call failed"])`,
      'stuck',
      2200,
    ),
  )

  // 9. Highest priority: waiting for user approval, question answer, secret card, or subagent needing attention (shielded)
  lines.push(
    buildStateRule(
      ':has([data-pending-user-input-options],[data-composer-banner-stack] [data-v2-item-type="approval_request"],[data-composer-banner-stack] [data-v2-item-type="user_input_request"],[data-v2-item-type="approval_request"] button:not(:disabled),[data-v2-item-type="secret_request"] form,[data-v2-item-type="subagent"][aria-description="Needs approval"],[data-v2-item-type="subagent"][aria-description="Needs input"],[data-thread-now-line="true"] svg.lucide-user-exclamation,[data-thread-now-line="true"] .text-info-foreground)',
      'shielded',
      2600,
    ),
  )

  lines.push(
    `@media (prefers-reduced-motion:reduce){${ANCHOR}::before,${ANCHOR}::after{animation:none!important}}`,
    /* Yield cleanly to the live Canvas overlay when the update-proof Electron plugin is active */
    `:root[data-t3bc-plugin="1"] ${ANCHOR}::before,:root[data-t3bc-plugin="1"] ${ANCHOR}::after,:root[data-t3bc-plugin="1"] ${BADGE_ANCHOR}{display:none!important}`,
  )

  lines.push(formatLiveOverrideBlock(liveOverride, { maxMinis: safeMaxMinis, overflowMode: safeOverflow, swarmRow }))

  return lines.join('\n')
}

export function formatLiveOverrideBlock(liveOverride, { maxMinis = MAX_MINIS, overflowMode = 'swarm', swarmRow = maxMinis } = {}) {
  if (!liveOverride || !liveOverride.scene) {
    return `${LIVE_MARKER_START}\n${LIVE_MARKER_END}`
  }
  const row = SCENE_ROW_INDEX[liveOverride.scene] ?? 0
  const meta = SCENE_ROWS[row]
  const dur = liveOverride.durationMs ?? meta.durationMs
  const activeCount = Math.max(0, Number(liveOverride.activeSubagents ?? liveOverride.minis) || 0)
  const cap = overflowMode === 'badge' ? 1 : Math.max(1, Math.min(MAX_MINIS, Number(liveOverride.maxMinis ?? maxMinis) || MAX_MINIS))
  const isOverflow = activeCount > cap
  const mrow =
    liveOverride.swarmRow || (isOverflow && overflowMode !== 'badge')
      ? Math.min(swarmRow, cap)
      : Math.max(0, Math.min(cap - 1, activeCount - 1))

  const rules = [
    `${ANCHOR}::before{--t3bc-row:${row}!important;--t3bc-dur:${dur}ms!important}`,
  ]
  if (activeCount > 0) {
    rules.push(`${ANCHOR}::after{--t3bc-minis:1!important;--t3bc-mrow:${mrow}!important}`)
  } else {
    rules.push(`${ANCHOR}::after{--t3bc-minis:0!important}`)
  }

  const badgeText =
    typeof liveOverride.badgeText === 'string'
      ? liveOverride.badgeText
      : isOverflow
        ? overflowMode === 'badge'
          ? `×${activeCount}`
          : `+${activeCount - cap} (${activeCount})`
        : ''

  if (badgeText) {
    rules.push(`${BADGE_ANCHOR}{--t3bc-badge:1!important;--t3bc-badge-text:"${escapeCssString(badgeText)}"!important}`)
  } else {
    rules.push(`${BADGE_ANCHOR}{--t3bc-badge:0!important;--t3bc-badge-text:""!important}`)
  }

  return `${LIVE_MARKER_START}\n${rules.join('\n')}\n${LIVE_MARKER_END}`
}

/**
 * Surgically update only the live-daemon override block inside an existing theme JSON object.
 */
export function patchThemeLiveOverride(themeObj, liveOverride, options) {
  const css = typeof themeObj.css === 'string' ? themeObj.css : ''
  const block = formatLiveOverrideBlock(liveOverride, options)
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
 * Build a pure T3 Code color theme JSON (zero Clawd sprite CSS inside).
 * Used when Busy Clawd is rendered independently by the Electron plugin across ALL themes.
 */
export function buildColorTheme(options = {}) {
  let presetDefaults = {}
  if (options.preset) {
    const found = THEME_PRESETS[options.preset]
    if (!found) {
      throw new Error(`Unknown preset "${options.preset}". Available: ${Object.keys(THEME_PRESETS).join(', ')}`)
    }
    presetDefaults = found
  }
  const base = options.base ?? presetDefaults.base ?? 't3-code'
  const rawName = options.name ?? (presetDefaults.name ? presetDefaults.name.replace(/^Busy Clawd:\s*/i, '') : base)
  const baseTheme = loadBaseTheme(base)
  const css = typeof baseTheme.css === 'string' ? baseTheme.css : ''

  const theme = {
    version: 1,
    name: String(rawName).slice(0, 48),
    appearance: baseTheme.appearance,
    ...(baseTheme.canvas ? { canvas: baseTheme.canvas } : {}),
    ...(baseTheme.accent ? { accent: baseTheme.accent } : {}),
    ...(baseTheme.colors ? { colors: baseTheme.colors } : {}),
    ...(baseTheme.variants ? { variants: baseTheme.variants } : {}),
    ...(css ? { css } : {}),
  }

  return {
    theme,
    stats: {
      cssLength: css.length,
      cssLimit: T3_THEME_CSS_MAX_CHARS,
      jsonBytes: Buffer.byteLength(JSON.stringify(theme)),
      colorOnly: true,
    },
  }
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
  const maxMinis = Math.max(1, Math.min(MAX_MINIS, Number(options.maxMinis) || MAX_MINIS))
  const overflowMode = MINIS_OVERFLOW_MODES.includes(options.overflowMode) ? options.overflowMode : 'swarm'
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
    const sheetMaxMinis = overflowMode === 'badge' ? 1 : maxMinis
    mainSheet = renderMainSpriteSheet({ computer, everyone, scale: candidateScale, idle, fx })
    minisSheet = renderMinisSpriteSheet({ everyone, scale: candidateScale, fx, maxMinis: sheetMaxMinis })
    const clawdCss = buildBusyClawdCss({
      mainSheet,
      minisSheet,
      size,
      position,
      showMinis,
      maxMinis: sheetMaxMinis,
      overflowMode,
      fx,
      liveOverride,
    })
    mergedCss = baseTheme.css ? `${baseTheme.css}\n${clawdCss}` : clawdCss
    usedScale = candidateScale
    if (mergedCss.length <= T3_THEME_CSS_MAX_CHARS) break
  }

  if (mergedCss.length > T3_THEME_CSS_MAX_CHARS) {
    throw new Error(
      `Combined CSS is ${mergedCss.length} chars, exceeding T3 Code's ${T3_THEME_CSS_MAX_CHARS}-char limit. Try --scale 1, --max-minis 3, --no-minis, or a smaller base theme.`,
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
      maxMinis: overflowMode === 'badge' ? 1 : maxMinis,
      overflowMode,
    },
    mainSheet,
    minisSheet,
  }
}
