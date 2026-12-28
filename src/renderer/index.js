import { RetroSoundEngine } from './audio.js'
import { ClawdCanvasController } from './clawd-canvas.js'
import { HyperspaceAndRainController } from './hyperspace.js'
import { NativeSettingsController } from './settings-panel.js'
import { StatusTickerController } from './ticker.js'

const PLUGIN_CSS = `
/* Universal Busy Clawd Plugin Styles (100% theme-independent; works on ANY T3 Code theme) */
[data-slot="composer-host"],
[data-slot="composer-host"] > div:has([data-chat-composer-form]),
[data-chat-composer-form="true"] {
  overflow: visible !important;
}
[data-slot="composer-host"] > div:has([data-chat-composer-form]) {
  position: relative !important;
}

.t3bc-live-stage {
  position: absolute;
  bottom: 100%;
  right: 14px;
  left: auto;
  display: flex;
  align-items: flex-end;
  pointer-events: none;
  z-index: 32;
}
.t3bc-live-stage[data-position="left"] {
  left: 14px;
  right: auto;
}
.t3bc-live-stage[data-position="center"] {
  left: 50%;
  right: auto;
  transform: translateX(-50%);
}
.t3bc-live-canvas {
  display: block;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: none;
}
.t3bc-clawd-hit {
  position: absolute;
  right: 0;
  bottom: 0;
  background: transparent;
  border: 0;
  padding: 0;
  margin: 0;
  cursor: pointer;
  pointer-events: auto;
  outline: none;
}
.t3bc-overflow-badge {
  align-items: center;
  height: 20px;
  padding: 0 7px;
  margin-right: 6px;
  margin-bottom: 7px;
  border-radius: 999px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  background: color-mix(in srgb, var(--card, #111114) 94%, transparent);
  color: var(--foreground, #f4f4f6);
  border: 1px solid color-mix(in srgb, var(--primary, #346bf1) 55%, var(--border, #2a2a32));
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
}

/* Hover Status Card */
.t3bc-hover-card {
  position: absolute;
  right: 0;
  bottom: calc(100% + 6px);
  width: 268px;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--popover, var(--card, #111114)) 96%, transparent);
  color: var(--foreground, #f4f4f6);
  border: 1px solid var(--border, #27272f);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.48);
  backdrop-filter: blur(12px);
  pointer-events: auto;
  z-index: 45;
  font-size: 12px;
}
.t3bc-hc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
.t3bc-hc-tag {
  font-family: ui-monospace, monospace;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary, #346bf1) 20%, transparent);
  color: var(--foreground, #f4f4f6);
}
.t3bc-hc-meta {
  font-size: 11px;
  color: var(--muted-foreground, #8c8c99);
  margin-bottom: 8px;
  font-family: ui-monospace, monospace;
}
.t3bc-hc-subs {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
  padding-top: 6px;
  border-top: 1px solid var(--border, #24242c);
}
.t3bc-hc-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.t3bc-hc-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: 0 0 6px;
  background: #38bdf8;
}
.t3bc-hc-dot.is-waiting { background: #f472b6; }
.t3bc-hc-dot.is-pending { background: #fbbf24; }
.t3bc-hc-more {
  font-size: 10px;
  color: var(--muted-foreground, #8c8c99);
}
.t3bc-hc-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-hc-btn {
  border: 1px solid var(--border, #2c2c36);
  background: var(--secondary, #1a1a20);
  color: var(--foreground, #f4f4f6);
  border-radius: 7px;
  padding: 4px 8px;
  font-size: 11px;
  cursor: pointer;
}
.t3bc-hc-btn:hover { border-color: var(--primary, #346bf1); }
.t3bc-hc-btn.is-primary {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-hc-btn.is-on {
  border-color: #a855f7;
  background: rgba(168, 85, 247, 0.24);
  color: #f3e8ff;
}

/* Status Ticker + Live Tokens */
.t3bc-ticker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  line-height: 1.35;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--muted-foreground, #90909d);
  white-space: nowrap;
  max-width: 340px;
  overflow: hidden;
  text-overflow: ellipsis;
  user-select: none;
  transition: color 180ms, border-color 180ms, background-color 180ms, opacity 180ms;
}
.t3bc-ticker[data-placement="below-bar"] {
  display: inline-flex;
  height: 24px;
  padding: 0 9px;
  margin-top: 6px;
  margin-left: 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--card, #111114) 88%, transparent);
  border: 1px solid color-mix(in srgb, var(--border, #26262f) 85%, transparent);
}
.t3bc-ticker[data-placement="top-left"] {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 14px;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--card, #111114) 92%, transparent);
  border: 1px solid var(--border, #26262f);
  backdrop-filter: blur(8px);
  z-index: 31;
}
.t3bc-ticker[data-placement="floating-hud"] {
  position: absolute;
  left: 14px;
  bottom: 94px;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--card, #111114) 88%, transparent);
  border: 1px solid var(--border, #282832);
  backdrop-filter: blur(10px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
  z-index: 31;
}
.t3bc-ticker[data-working="1"] {
  color: var(--foreground, #f4f4f6);
  border-color: color-mix(in srgb, var(--primary, #346bf1) 45%, var(--border, #26262f));
}
.t3bc-ticker[data-hyperspace="1"] {
  color: #f3e8ff;
  border-color: rgba(168, 85, 247, 0.58);
  background: rgba(34, 12, 62, 0.78);
  box-shadow: 0 0 14px rgba(168, 85, 247, 0.25);
}
.t3bc-ticker-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 7px;
  background: var(--muted-foreground, #6f6f7a);
}
.t3bc-ticker[data-working="1"] .t3bc-ticker-dot {
  background: var(--primary, #38bdf8);
  animation: t3bc-pulse 1.3s ease-in-out infinite;
}
.t3bc-ticker[data-hyperspace="1"] .t3bc-ticker-dot {
  background: #c084fc;
  box-shadow: 0 0 8px #c084fc;
}
.t3bc-ticker[data-scene="shielded"] .t3bc-ticker-dot { background: #fbbf24; }
.t3bc-ticker[data-scene="stuck"] .t3bc-ticker-dot { background: #fb7185; }
.t3bc-ticker-quip {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
}
.t3bc-ticker-sep { opacity: 0.45; }
.t3bc-ticker-tokens { opacity: 0.88; font-variant-numeric: tabular-nums; }
.t3bc-ticker-time {
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
  padding-left: 3px;
}
@keyframes t3bc-pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.35); opacity: 0.55; }
}

/* Purple Hyperspace & Matrix Rain Canvases */
.t3bc-hyperspace-bg,
.t3bc-matrix-rain-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.t3bc-hyper-panel {
  position: relative;
  width: 100%;
  margin-bottom: 6px;
  border-radius: 12px;
  border: 1px solid rgba(168, 85, 247, 0.42);
  background: linear-gradient(90deg, rgba(20, 8, 42, 0.88), rgba(38, 12, 72, 0.82), rgba(18, 9, 38, 0.88));
  box-shadow: 0 0 22px rgba(139, 92, 246, 0.22), inset 0 0 18px rgba(192, 132, 252, 0.1);
  overflow: hidden;
  z-index: 25;
}
.t3bc-hyper-backdrop-rail {
  min-height: 42px;
}
.t3bc-hyper-backdrop-rail[data-collapsed="1"] .t3bc-hyper-rail-nodes {
  display: none;
}
.t3bc-hyper-arc-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}
.t3bc-hyper-rail-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px 10px 6px;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
}
.t3bc-hyper-rail-head {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
}
.t3bc-hyper-badge {
  font-family: ui-monospace, monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #e9d5ff;
  background: rgba(147, 51, 234, 0.32);
  border: 1px solid rgba(192, 132, 252, 0.45);
  border-radius: 999px;
  padding: 2px 8px;
  white-space: nowrap;
}
.t3bc-hyper-collapse {
  border: 1px solid rgba(192, 132, 252, 0.35);
  background: rgba(18, 8, 36, 0.65);
  color: #e9d5ff;
  border-radius: 6px;
  padding: 1px 6px;
  font-size: 11px;
  cursor: pointer;
}
.t3bc-hyper-rail-nodes {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1 1 auto;
}
.t3bc-hyper-node {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-family: ui-monospace, monospace;
  color: #f5f3ff;
  background: rgba(24, 12, 48, 0.85);
  border: 1px solid rgba(168, 85, 247, 0.4);
  white-space: nowrap;
}
.t3bc-hyper-node.is-lead {
  border-color: rgba(217, 119, 87, 0.72);
  background: rgba(48, 18, 38, 0.9);
}
.t3bc-hyper-node-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #38bdf8;
  box-shadow: 0 0 6px #38bdf8;
  animation: t3bc-pulse 1.2s ease-in-out infinite;
}
.t3bc-hyper-node.is-lead .t3bc-hyper-node-dot { background: #d97757; box-shadow: 0 0 6px #d97757; }
.t3bc-hyper-node.is-waiting .t3bc-hyper-node-dot { background: #f472b6; box-shadow: 0 0 6px #f472b6; }

.t3bc-hyper-stage {
  height: 118px;
}
.t3bc-hyper-stage[data-collapsed="1"] {
  height: 32px;
}
.t3bc-hyper-stage-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.t3bc-hyper-stage-top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 10px;
}

.t3bc-hyper-ribbon {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  height: 46px;
  margin-bottom: 0;
  border-radius: 12px 12px 0 0;
  border-bottom: 0;
  pointer-events: none;
  z-index: 24;
}
.t3bc-hyper-ribbon-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

/* Native Busy Clawd Settings Tab inside T3 Code */
.t3bc-ns-root {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  color: var(--foreground, #f4f4f6);
  font-size: 13px;
}
.t3bc-ns-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 20px;
  border-bottom: 1px solid var(--border, #22222a);
  flex-wrap: wrap;
}
.t3bc-ns-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-ns-tab {
  border: 1px solid var(--border, #262630);
  background: transparent;
  color: var(--muted-foreground, #8c8c99);
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-tab:hover { color: var(--foreground, #f4f4f6); background: var(--secondary, #16161c); }
.t3bc-ns-tab.is-active {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-toast {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--primary, #346bf1) 22%, var(--card, #111114));
  color: var(--foreground, #f4f4f6);
  opacity: 0;
  transition: opacity 180ms;
}
.t3bc-ns-toast.is-show { opacity: 1; }
.t3bc-ns-scroll {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 18px 22px 40px;
}
.t3bc-ns-inner {
  max-width: 820px;
  margin: 0 auto;
}
.t3bc-ns-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.t3bc-ns-card {
  border: 1px solid var(--border, #24242c);
  background: var(--card, #101014);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.t3bc-ns-card-title {
  font-size: 13px;
  font-weight: 600;
}
.t3bc-ns-preview-card {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.t3bc-ns-preview-info {
  flex: 1 1 280px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.t3bc-ns-preview-canvas {
  width: 240px;
  height: 76px;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  background: color-mix(in srgb, var(--background, #000) 80%, transparent);
  border: 1px solid var(--border, #24242c);
  border-radius: 10px;
  padding: 6px;
}
.t3bc-ns-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  cursor: pointer;
}
.t3bc-ns-row-text { flex: 1 1 auto; }
.t3bc-ns-row-title { font-size: 13px; font-weight: 500; }
.t3bc-ns-row-desc { font-size: 11.5px; color: var(--muted-foreground, #8c8c99); line-height: 1.4; }
.t3bc-ns-switch {
  position: relative;
  width: 36px;
  height: 20px;
  flex: 0 0 36px;
}
.t3bc-ns-switch input { opacity: 0; width: 0; height: 0; }
.t3bc-ns-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--secondary, #27272f);
  border: 1px solid var(--border, #343440);
  transition: background 150ms;
}
.t3bc-ns-slider::after {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 150ms;
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider::after {
  transform: translateX(16px);
}
.t3bc-ns-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.t3bc-ns-label {
  font-size: 12px;
  color: var(--muted-foreground, #90909d);
}
.t3bc-ns-seg {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-ns-seg-btn {
  border: 1px solid var(--border, #282832);
  background: var(--secondary, #16161c);
  color: var(--foreground, #f4f4f6);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
}
.t3bc-ns-seg-btn.is-active {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
}
.t3bc-ns-preset {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  border: 1px solid var(--border, #262630);
  background: var(--secondary, #141419);
  color: var(--foreground, #f4f4f6);
  border-radius: 10px;
  padding: 9px 10px;
  cursor: pointer;
}
.t3bc-ns-preset.is-active {
  border-color: var(--primary, #346bf1);
  box-shadow: 0 0 0 1px var(--primary, #346bf1);
}
.t3bc-ns-swatch {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  flex: 0 0 24px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: linear-gradient(135deg, #111114 45%, #d97757 100%);
}
.t3bc-ns-swatch.is-matrix { background: linear-gradient(135deg, #000000 38%, #00ff66 68%, #d97757 100%); }
.t3bc-ns-swatch.is-blue-team { background: linear-gradient(135deg, #061020 45%, #38bdf8 100%); }
.t3bc-ns-swatch.is-red-team { background: linear-gradient(135deg, #14060b 45%, #f43f5e 100%); }
.t3bc-ns-swatch.is-hacked { background: linear-gradient(135deg, #030a04 45%, #00ff66 100%); }
.t3bc-ns-preset-name { font-size: 12.5px; font-weight: 600; }
.t3bc-ns-preset-meta { font-size: 10.5px; color: var(--muted-foreground, #8c8c99); }
.t3bc-ns-chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 170px;
  overflow-y: auto;
}
.t3bc-ns-chip {
  border: 1px solid var(--border, #282832);
  background: var(--secondary, #16161c);
  color: var(--foreground, #e4e4ec);
  border-radius: 8px;
  padding: 4px 9px;
  font-size: 11.5px;
  cursor: pointer;
}
.t3bc-ns-chip.is-active {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-input-row {
  display: flex;
  gap: 8px;
}
.t3bc-ns-input,
.t3bc-ns-select {
  flex: 1 1 auto;
  border: 1px solid var(--border, #2a2a36);
  background: var(--background, #09090c);
  color: var(--foreground, #f4f4f6);
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12.5px;
}
.t3bc-ns-quip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.t3bc-ns-quip-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  background: var(--secondary, #1a1a22);
  border: 1px solid var(--border, #2a2a36);
}
.t3bc-ns-quip-del {
  border: 0;
  background: transparent;
  color: var(--muted-foreground, #90909d);
  cursor: pointer;
  padding: 0 2px;
  font-size: 13px;
}
.t3bc-ns-quip-del:hover { color: #fb7185; }
.t3bc-ns-btn-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.t3bc-ns-btn {
  border: 1px solid var(--border, #2c2c38);
  background: var(--secondary, #18181f);
  color: var(--foreground, #f4f4f6);
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-btn.is-primary {
  background: var(--primary, #346bf1);
  border-color: var(--primary, #346bf1);
  color: var(--primary-foreground, #ffffff);
}
.t3bc-ns-btn.is-danger { color: #fb7185; }
.t3bc-ns-kv {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: var(--muted-foreground, #90909d);
}
`

function detectCurrentThreadId() {
  const path = location.pathname || ''
  const parts = path.split('/').filter(Boolean)
  for (let i = parts.length - 1; i >= 0; i--) {
    const seg = decodeURIComponent(parts[i])
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(seg) || seg.startsWith('thread:')) {
      return seg
    }
  }
  return null
}

function detectDomSignals(pane, composerForm) {
  let workingDom = false
  let sceneDom = null
  let ultracodeDomActive = false
  let workflowDomActive = false
  let domSubagentCount = 0

  if (pane) {
    if (
      pane.querySelector('[data-pending-user-input-options], [data-thread-now-line="true"] svg.lucide-user-exclamation')
    ) {
      workingDom = true
      sceneDom = 'shielded'
    } else if (pane.querySelector('[data-streaming]')) {
      workingDom = true
      sceneDom = 'reply'
    } else if (
      pane.querySelector(
        '[data-timeline-row-kind="working"], [data-timeline-row-kind="thinking"], [data-timeline-row-kind="work-live"], [data-thread-now-line="true"] svg.lucide-circle-dashed',
      ) ||
      composerForm?.querySelector('button[aria-label="Stop generation"], button[aria-label="Stopping"]')
    ) {
      workingDom = true
      sceneDom = 'think'
    }

    if (pane.querySelector('[data-workflow-expanded], [data-workflow-opening]')) {
      workflowDomActive = true
    }

    const activeCards = pane.querySelectorAll(
      '[data-v2-item-type="subagent"]:is([aria-description="Running"],[aria-description="Waiting"],[aria-description="Queued"])',
    ).length
    const panelActive = document.querySelectorAll('[data-testid="thread-subagents-panel"] .bg-info').length
    const hasNowLineSubs = Boolean(pane.querySelector('[data-thread-now-line="true"] svg.lucide-circle-dashed'))
    domSubagentCount = Math.max(activeCards, panelActive, hasNowLineSubs ? 1 : 0)
  }

  if (composerForm) {
    // Detect active Ultracode toggle button in composer controls
    for (const btn of composerForm.querySelectorAll('button, [role="switch"]')) {
      const text = (btn.textContent || btn.getAttribute('aria-label') || btn.getAttribute('title') || '').toLowerCase()
      if (!text.includes('ultracode')) continue
      const pressed =
        btn.getAttribute('aria-pressed') === 'true' ||
        btn.getAttribute('aria-checked') === 'true' ||
        btn.getAttribute('data-state') === 'on' ||
        btn.getAttribute('data-state') === 'checked' ||
        btn.getAttribute('data-pressed') === 'true' ||
        btn.dataset.active === 'true'
      if (pressed) {
        ultracodeDomActive = true
        break
      }
    }
  }

  // Detect active Matrix theme via CSS variable tag OR telemetry activeThemeId
  const tagVal = (getComputedStyle(document.documentElement).getPropertyValue('--t3bc-theme-tag') || '').replace(/["'\s]/g, '')
  const isMatrixCss = tagVal === 'matrix'

  return { workingDom, sceneDom, ultracodeDomActive, workflowDomActive, domSubagentCount, isMatrixCss }
}

function bootBusyClawdRenderer() {
  if (typeof window === 'undefined') return
  if (typeof window.__T3BC_DESTROY__ === 'function') {
    try {
      window.__T3BC_DESTROY__()
    } catch {}
  }
  if (window.__T3BC_PLUGIN_V1__) return
  window.__T3BC_PLUGIN_V1__ = true

  let destroyed = false
  let rafId = null
  let pollTimer = null
  let sseReconnectTimer = null

  const bridgeUrl = (window.__T3BC_BRIDGE_URL__ || 'http://127.0.0.1:4193').replace(/\/+$/, '')

  // Inject plugin CSS
  if (!document.getElementById('t3bc-plugin-style')) {
    const style = document.createElement('style')
    style.id = 't3bc-plugin-style'
    style.textContent = PLUGIN_CSS
    document.head.appendChild(style)
  }

  let config = {
    themeId: 't3-busy-clawd',
    base: 't3-code',
    fx: 'none',
    him: {},
    minis: [{}, {}, {}, {}, {}],
    idle: 'default',
    computer: 0,
    size: 100,
    position: 'right',
    showMinis: true,
    maxMinis: 4,
    overflowMode: 'swarm',
    ticker: { enabled: true, placement: 'top-left', showTokens: true, showElapsed: true, rotateSec: 4.5, excludeDefaults: false, customQuips: [] },
    hyperspace: { style: 'backdrop-rail', trigger: 'auto', opacity: 0.72, warpSpeed: 1, showInteractions: true, previewMode: false },
    effects: {
      enabled: true,
      paperPlanes: true,
      idleLife: true,
      interactive: true,
      celebrations: true,
      intensityScaling: true,
      matrixRain: 'auto',
      matrixRainOpacity: 0.24,
      sound: false,
      soundVolume: 0.25,
    },
  }
  let catalog = null
  let telemetry = {
    working: false,
    scene: 'idle',
    toolLabel: 'Standing by',
    startedAt: null,
    activeSubagentCount: 0,
    totalActiveSubagents: 0,
    activeSubagents: [],
    tokens: {},
    workflows: [],
    interactions: [],
    activityIntensity: 0,
    activeThemeId: null,
  }
  let mergedState = { ...telemetry, hyperspaceActive: false, isMatrixTheme: false }

  const sound = new RetroSoundEngine()
  const ticker = new StatusTickerController()
  const hyperspace = new HyperspaceAndRainController()

  let settingsCtrl = null
  const clawd = new ClawdCanvasController({
    sound,
    onOpenSettings: () => settingsCtrl?.openNativeTab(),
    onToggleHyperspacePreview: () => {
      config = {
        ...config,
        hyperspace: { ...config.hyperspace, previewMode: !config.hyperspace?.previewMode },
      }
      fetch(`${bridgeUrl}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      }).catch(() => {})
    },
  })

  settingsCtrl = new NativeSettingsController({
    bridgeUrl,
    getConfig: () => config,
    setConfig: next => {
      config = next
      syncPluginFlag()
    },
    getCatalog: () => catalog,
    getState: () => mergedState,
    sound,
  })

  function syncPluginFlag() {
    if (config?.effects?.enabled === false) {
      delete document.documentElement.dataset.t3bcPlugin
    } else {
      document.documentElement.dataset.t3bcPlugin = '1'
    }
  }
  syncPluginFlag()

  // Initial fetch of config + catalog
  fetch(`${bridgeUrl}/api/state`)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (data?.config) {
        config = data.config
        syncPluginFlag()
        if (settingsCtrl.active) settingsCtrl.renderPanel()
      }
    })
    .catch(() => {})

  fetch(`${bridgeUrl}/api/catalog`)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (data) {
        catalog = data
        if (settingsCtrl.active) settingsCtrl.renderPanel()
      }
    })
    .catch(() => {})

  // Live SSE config stream so edits in standalone GUI or another window update immediately
  let sse = null
  function connectSse() {
    try {
      sse = new EventSource(`${bridgeUrl}/api/events`)
      sse.addEventListener('config', ev => {
        try {
          const parsed = JSON.parse(ev.data)
          if (parsed && typeof parsed === 'object') {
            config = parsed
            syncPluginFlag()
            if (settingsCtrl.active) settingsCtrl.renderPanel()
          }
        } catch {}
      })
      sse.onerror = () => {
        try { sse.close() } catch {}
        if (!destroyed) sseReconnectTimer = setTimeout(connectSse, 4000)
      }
    } catch {}
  }
  connectSse()

  // Telemetry poller (~750ms, pauses when window hidden)
  let pollInFlight = false
  async function pollTelemetry() {
    if (destroyed || document.hidden || pollInFlight) return
    pollInFlight = true
    try {
      const tid = detectCurrentThreadId()
      const q = tid ? `?threadId=${encodeURIComponent(tid)}` : ''
      const r = await fetch(`${bridgeUrl}/api/telemetry${q}`)
      if (r.ok) {
        const next = await r.json()
        if (next && typeof next === 'object') telemetry = next
      }
    } catch {}
    pollInFlight = false
  }
  pollTelemetry()
  pollTimer = setInterval(pollTelemetry, 750)

  // Observe Settings sidebar mounting quickly on SPA route transitions
  const mo = new MutationObserver(() => {
    if (!destroyed) settingsCtrl.scanAndMount()
  })
  mo.observe(document.body, { childList: true, subtree: true })

  // Main lightweight RAF visual loop
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let wasHyperspace = false

  function loop(nowMs) {
    if (destroyed) return
    if (!document.hidden) {
      const pane = document.querySelector('[data-chat-canvas]') || document.querySelector('[data-side-chat-pane]')
      const composerForm = pane?.querySelector('[data-chat-composer-form="true"]') || document.querySelector('[data-chat-composer-form="true"]')
      const composerAnchor = composerForm?.closest('[data-slot="composer-host"] > div') || composerForm?.parentElement || null

      const dom = detectDomSignals(pane, composerForm)
      const activeSubs = Math.max(Number(telemetry.activeSubagentCount) || 0, dom.domSubagentCount)
      const working = Boolean(telemetry.working || dom.workingDom)
      const scene = dom.sceneDom === 'shielded' ? 'shielded' : telemetry.working ? telemetry.scene : dom.sceneDom || telemetry.scene || 'idle'

      const hypCfg = config?.hyperspace || {}
      const trigger = hypCfg.trigger || 'auto'
      const hasFormalWorkflow = Boolean(dom.workflowDomActive || (telemetry.workflows && telemetry.workflows.length > 0))
      const hyperspaceActive =
        hypCfg.style !== 'off' &&
        (Boolean(hypCfg.previewMode) ||
          trigger === 'always' ||
          dom.ultracodeDomActive ||
          hasFormalWorkflow ||
          (trigger === 'auto' && activeSubs >= 2))

      if (hyperspaceActive && !wasHyperspace) {
        sound.play('hyperspace', config)
      }
      wasHyperspace = hyperspaceActive

      const isMatrixTheme = Boolean(dom.isMatrixCss || telemetry.activeThemeId === 'matrix')

      mergedState = {
        ...telemetry,
        threadId: detectCurrentThreadId() || telemetry.threadId,
        working,
        scene,
        activeSubagentCount: activeSubs,
        ultracodeDomActive: dom.ultracodeDomActive,
        hyperspaceActive,
        isMatrixTheme,
        celebrating: nowMs < clawd.celebrateUntil,
      }

      const reducedMotion = Boolean(reducedMotionQuery.matches)

      clawd.update({ composerAnchor, config, state: mergedState, nowMs, reducedMotion })
      ticker.update({ pane, composerAnchor, composerForm, config, state: mergedState, nowMs })
      hyperspace.update({ pane, composerAnchor, config, state: mergedState, nowMs, reducedMotion })
      settingsCtrl.scanAndMount()
    }
    if (!destroyed) rafId = requestAnimationFrame(loop)
  }

  rafId = requestAnimationFrame(loop)

  window.__T3BC_DESTROY__ = () => {
    destroyed = true
    if (rafId) cancelAnimationFrame(rafId)
    if (pollTimer) clearInterval(pollTimer)
    if (sseReconnectTimer) clearTimeout(sseReconnectTimer)
    try { sse?.close() } catch {}
    try { mo.disconnect() } catch {}
    try { clawd.unmount() } catch {}
    try { ticker.unmount() } catch {}
    try { hyperspace.destroy() } catch {}
    try { settingsCtrl.deactivateTab() } catch {}
    for (const el of document.querySelectorAll('[data-t3bc-settings-nav-item="true"], #t3bc-native-settings-panel')) {
      el.remove()
    }
    delete document.documentElement.dataset.t3bcPlugin
    delete window.__T3BC_PLUGIN_V1__
    delete window.__T3BC_DESTROY__
  }

  // Expose debug/test hook for verification
  window.__T3BC_RUNTIME__ = {
    getConfig: () => config,
    getState: () => mergedState,
    openSettings: () => settingsCtrl.openNativeTab(),
    pet: () => clawd.hitEl?.click(),
    destroy: () => window.__T3BC_DESTROY__?.(),
  }
}

bootBusyClawdRenderer()
