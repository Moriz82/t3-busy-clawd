/** The settings tab. */
export const SETTINGS_CSS = `
/* Native Busy Clawd Settings Tab inside T3 Code */
/* T3's page actions ("Restore device defaults") reset T3 Code, not Clawd: keep only Close. */
[data-t3bc-active] > header > div:last-child > :not(:last-child) { display: none; }
.t3bc-ns-root {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  container-type: inline-size;
  color: var(--foreground);
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.t3bc-ns-root [hidden] { display: none !important; }
.t3bc-ns-root button, .t3bc-ns-root select, .t3bc-ns-root input { font-family: inherit; }
.t3bc-ns-root :is(button, a, select, input):focus-visible { outline: 2px solid var(--ring); outline-offset: 1px; }
.t3bc-ns-tabs {
  display: flex;
  gap: 4px;
  padding: 8px 20px;
  overflow-x: auto;
  scroll-padding: 0 20px;
  scrollbar-width: none;
  flex: 0 0 auto;
}
.t3bc-ns-tab {
  border: 0;
  background: transparent;
  color: var(--muted-foreground);
  height: 28px;
  padding: 0 10px;
  border-radius: var(--control-radius, 0.5rem);
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
.t3bc-ns-tab:hover { color: var(--foreground); }
.t3bc-ns-tab[aria-selected="true"] {
  background: var(--accent);
  color: var(--foreground);
}
.t3bc-ns-pinned {
  position: relative;
  flex: 0 0 auto;
  border-block: 1px solid var(--border);
}
.t3bc-ns-toast {
  position: absolute;
  top: 10px;
  left: 50%;
  translate: -50% 0;
  z-index: 40;
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--popover);
  color: var(--popover-foreground, var(--foreground));
  pointer-events: none;
  opacity: 0;
  transition: opacity 180ms;
}
.t3bc-ns-toast.is-show { opacity: 1; }

/* The live stage: the page of a small chat, with its message box at the bottom */
.t3bc-ns-mock {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
}
.t3bc-ns-mock-anchor { position: relative; }
.t3bc-ns-stage .t3bc-ns-mock {
  height: 152px;
  padding: 0 24px 10px;
}
.t3bc-ns-stage .t3bc-ns-mock-anchor {
  width: 100%;
  max-width: 848px;
  margin: 0 auto;
}
.t3bc-ns-stage.is-tall .t3bc-ns-mock { height: 208px; }
.t3bc-ns-stage.is-tall .t3bc-ns-mock:has(.t3bc-hyper-stage) { height: 280px; }
.t3bc-ns-composer {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 6px;
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  background: var(--card);
}
.t3bc-ns-composer .t3bc-ns-select {
  flex: 0 1 210px;
  min-width: 0;
  border-color: transparent;
  background: transparent;
  font-weight: 500;
}
.t3bc-ns-composer .t3bc-ns-value { min-width: 64px; text-align: center; white-space: nowrap; }
.t3bc-ns-grow { flex: 1 1 auto; }
.t3bc-ns-stage .t3bc-ticker[data-placement="floating-hud"] { bottom: 68px; }
.t3bc-ns-stage .t3bc-ticker[data-placement="below-bar"] { display: flex; width: max-content; }
.t3bc-ns-stage-off {
  position: absolute;
  inset: 0 0 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--muted-foreground);
}
.t3bc-ns-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  border: 0;
  border-radius: var(--control-radius, 0.5rem);
  background: transparent;
  color: var(--muted-foreground);
  cursor: pointer;
}
.t3bc-ns-icon-btn:hover { background: var(--accent); color: var(--foreground); }

.t3bc-ns-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  outline: none;
  scrollbar-gutter: stable both-edges;
  padding: 24px 24px 48px;
}
.t3bc-ns-inner {
  max-width: 848px;
  margin: 0 auto;
}
.t3bc-ns-stack {
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.t3bc-ns-card {
  border: 1px solid color-mix(in oklab, var(--border) 60%, transparent);
  background: color-mix(in oklab, var(--card) 40%, transparent);
  border-radius: 0.75rem;
}
.t3bc-ns-card > * { padding: 12px 16px; }
.t3bc-ns-card > * + * { border-top: 1px solid color-mix(in oklab, var(--border) 60%, transparent); }
.t3bc-ns-section { display: flex; flex-direction: column; gap: 10px; }
.t3bc-ns-section-head { padding: 0 16px; }
.t3bc-ns-section-head p { max-width: 65ch; }
.t3bc-ns-section-title { font-size: 1rem; line-height: 1.75rem; font-weight: 600; }
.t3bc-ns-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  cursor: pointer;
}
.t3bc-ns-row-text { flex: 1 1 240px; }
.t3bc-ns-row-text > * { display: block; }
.t3bc-ns-row-title { font-weight: 500; }
.t3bc-ns-row-desc { font-size: 0.75rem; line-height: 1.125rem; color: var(--muted-foreground); }
.t3bc-ns-row-title + .t3bc-ns-row-desc { margin-top: 4px; }
.t3bc-ns-switch {
  position: relative;
  width: 30px;
  height: 18px;
  flex: 0 0 30px;
}
.t3bc-ns-switch input { opacity: 0; width: 0; height: 0; }
.t3bc-ns-slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--input);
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
  background: var(--muted-foreground);
  transition: transform 150ms;
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider {
  background: var(--primary);
}
.t3bc-ns-switch input:checked + .t3bc-ns-slider::after {
  background: var(--background);
  transform: translateX(12px);
}
.t3bc-ns-switch input:focus-visible + .t3bc-ns-slider { outline: 2px solid var(--ring); outline-offset: 1px; }
.t3bc-ns-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 32px;
  flex-wrap: wrap;
}
.t3bc-ns-value {
  color: var(--muted-foreground);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
.t3bc-ns-range { display: flex; align-items: center; gap: 10px; }
.t3bc-ns-range .t3bc-ns-value { min-width: 36px; text-align: right; }
.t3bc-ns-root input[type="range"] {
  appearance: none;
  width: 148px;
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--primary) var(--fill), var(--input) var(--fill));
  cursor: pointer;
}
.t3bc-ns-root input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--background);
  border: 2px solid var(--primary);
}
.t3bc-ns-seg {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.t3bc-ns-seg-btn {
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  min-height: 28px;
  padding: 0 10px;
  font-size: 0.875rem;
  cursor: pointer;
}
.t3bc-ns-seg-btn[aria-pressed="true"] {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
  color: var(--foreground);
}
/* Pictures to pick from */
.t3bc-ns-block { display: flex; flex-direction: column; gap: 12px; }
.t3bc-ns-group { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.t3bc-ns-tiles-title { font-size: 0.75rem; line-height: 1rem; font-weight: 500; color: var(--muted-foreground); }
.t3bc-ns-tiles {
  display: grid;
  gap: 8px;
  width: 100%;
  grid-template-columns: repeat(auto-fill, minmax(var(--tile), 1fr));
}
.t3bc-ns-tiles.is-s { --tile: 102px; }
.t3bc-ns-tiles.is-m { --tile: 168px; }
.t3bc-ns-tiles.is-l { --tile: 220px; }
.t3bc-ns-tile {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  padding: 6px 8px 8px;
  text-align: left;
  border: 1px solid color-mix(in oklab, var(--border) 60%, transparent);
  border-radius: var(--control-radius, 0.5rem);
  background: transparent;
  color: var(--foreground);
  font-size: 0.75rem;
  line-height: 1rem;
  cursor: pointer;
}
.t3bc-ns-tile:hover { background: var(--accent); }
.t3bc-ns-tile.is-plain { cursor: default; background: transparent; }
.t3bc-ns-tile:is([aria-pressed="true"], [aria-expanded="true"]) {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
}
.t3bc-ns-tile-label { font-weight: 500; overflow-wrap: anywhere; }
.t3bc-ns-tile-desc { color: var(--muted-foreground); }
.t3bc-ns-tile canvas {
  display: block;
  width: 100%;
  margin-bottom: 6px;
}
.t3bc-ns-root canvas.is-portrait { height: 76px; }
.t3bc-ns-root canvas.is-scene { height: 105px; }
.t3bc-ns-root canvas.is-helpers { height: 60px; }
.t3bc-ns-root canvas.is-wide { height: 92px; border-radius: 4px; }
.t3bc-ns-card-tile { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-width: 0; }
.t3bc-ns-card-tile > .t3bc-ns-tile { width: 100%; flex: 1; }
.t3bc-ns-row-picture { flex: 0 0 110px; width: 110px; height: 76px; }
.t3bc-ns-row:has(.t3bc-ns-row-picture) { gap: 16px; }
.t3bc-ns-row:has(input:not(:checked)) .t3bc-ns-row-picture { opacity: 0.35; }

.t3bc-ns-provider { display: flex; flex-direction: column; gap: 12px; }
.t3bc-ns-provider-line { display: grid; grid-template-columns: 112px 1fr; gap: 24px; align-items: start; }
.t3bc-ns-provider-name { padding: 6px 8px; }
.t3bc-ns-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border-radius: 0.625rem;
  background: color-mix(in oklab, var(--foreground) 4%, transparent);
}
.t3bc-ns-panel-head { display: flex; align-items: center; justify-content: space-between; min-height: 28px; }
.t3bc-ns-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.t3bc-ns-toolbar .t3bc-ns-input { flex: 0 1 240px; }

/* A small chat with real helpers, for the overflow choices */
.t3bc-ns-tile .t3bc-ns-mock { height: 104px; margin-bottom: 6px; }
.t3bc-ns-tile .t3bc-ns-mock canvas { margin: 0; width: auto; }
.t3bc-ns-tile .t3bc-ns-mock .t3bc-live-stage { zoom: 0.6; }
.t3bc-ns-mock-edge { height: 10px; border: 1px solid var(--border); border-bottom: 0; border-radius: 8px 8px 0 0; background: var(--card); }
.t3bc-ns-tile .t3bc-ns-mock canvas.t3bc-ns-cover { position: absolute; inset: 0; width: 100%; height: 100%; }

.t3bc-ns-swatch { display: flex; height: 64px; margin-bottom: 6px; border-radius: 4px; overflow: hidden; box-shadow: inset 0 0 0 1px var(--border); }
.t3bc-ns-swatch i { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6px; padding: 0 12px; background: linear-gradient(var(--card), var(--card)) center / 100% 40px no-repeat var(--page); }
.t3bc-ns-swatch b { height: 4px; border-radius: 2px; background: var(--text); }
.t3bc-ns-swatch b + b { width: 45%; height: 8px; background: var(--accent); }

.t3bc-ns-diagram { position: relative; display: block; height: 78px; margin-bottom: 6px; border-radius: 4px; background: color-mix(in oklab, var(--foreground) 5%, transparent); }
.t3bc-ns-diagram i { position: absolute; border-radius: 3px; }
.t3bc-ns-diagram .is-line { left: 12px; right: 40%; top: 10px; height: 4px; background: color-mix(in oklab, var(--foreground) 14%, transparent); }
.t3bc-ns-diagram .is-line.is-short { top: 19px; right: 58%; }
.t3bc-ns-diagram .is-box { left: 12px; right: 12px; bottom: 16px; height: 20px; border: 1px solid color-mix(in oklab, var(--foreground) 28%, transparent); border-radius: 5px; }
.t3bc-ns-diagram .is-pill { left: 18px; width: 40px; height: 8px; border-radius: 4px; background: var(--primary); bottom: 39px; }
.t3bc-ns-diagram[data-placement="below-bar"] .is-pill { bottom: 4px; }
.t3bc-ns-diagram[data-placement="floating-hud"] .is-pill { left: 12px; bottom: 46px; box-shadow: 0 2px 5px color-mix(in oklab, var(--foreground) 30%, transparent); }
.t3bc-ns-diagram[data-placement="hidden"] .is-pill { display: none; }

.t3bc-ns-input-row { display: flex; gap: 8px; }
.t3bc-ns-input,
.t3bc-ns-select {
  flex: 1 1 auto;
  height: 28px;
  border: 1px solid var(--input);
  background: var(--secondary);
  color: var(--foreground);
  border-radius: var(--control-radius, 0.5rem);
  padding: 0 9px;
  font-size: 0.875rem;
}
.t3bc-ns-input::placeholder { color: var(--muted-foreground); }
.t3bc-ns-select :is(option, optgroup) { background: var(--popover); color: var(--foreground); }
.t3bc-ns-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.t3bc-ns-pill {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding-left: 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  background: var(--secondary);
  border: 1px solid var(--border);
}
.t3bc-ns-pill button { border: 0; background: transparent; color: var(--muted-foreground); width: 24px; height: 24px; border-radius: 999px; font-size: 0.875rem; cursor: pointer; }
.t3bc-ns-pill button:hover { color: var(--foreground); }
.t3bc-ns-btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
.t3bc-ns-btn {
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  height: 28px;
  flex: 0 0 auto;
  padding: 0 10px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-btn:hover:not(:disabled) { background: var(--accent); }
.t3bc-ns-btn:disabled { opacity: 0.5; cursor: default; }
.t3bc-ns-btn.is-primary, .t3bc-ns-btn.is-primary:hover { background: var(--primary); border-color: var(--primary); color: var(--primary-foreground); }
.t3bc-ns-btn.is-danger { color: var(--destructive-foreground, var(--destructive)); border-color: var(--destructive); }
.t3bc-ns-card-tile > .t3bc-ns-btn { height: 24px; padding: 0 8px; font-size: 0.75rem; }
.t3bc-ns-link { border: 0; padding: 0; background: none; color: var(--foreground); font-size: 0.75rem; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }

.t3bc-ns-drop { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.t3bc-ns-drop.is-over { background: color-mix(in oklab, var(--primary) 16%, transparent); }
.t3bc-ns-problems { color: var(--destructive-foreground, var(--destructive)); font-size: 0.75rem; white-space: pre-line; }
.t3bc-ns-root code { font-family: var(--font-mono); overflow-wrap: anywhere; }
.t3bc-ns-paths { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; font-size: 0.75rem; }
.t3bc-ns-paths dt { color: var(--muted-foreground); }

@container (max-width: 640px) {
  .t3bc-ns-provider-line { grid-template-columns: 100px 1fr; gap: 12px; }
  .t3bc-ns-tiles.is-l { --tile: 200px; }
  .t3bc-ns-tiles:has(.t3bc-ns-cover) { --tile: 100%; }
  /* Too narrow for the ticker and the helpers side by side. */
  .t3bc-ns-stage .t3bc-ticker[data-placement="top-left"] { bottom: calc(100% + 64px); }
  .t3bc-ns-stage.is-tall .t3bc-ns-mock:has(.t3bc-hyper-stage) { height: 306px; }
}
@media (max-height: 640px) {
  .t3bc-ns-stage .t3bc-ns-mock { height: 120px; padding-bottom: 6px; }
}
`
