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
  color: var(--foreground);
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.t3bc-ns-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 20px;
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
}
.t3bc-ns-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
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
  cursor: pointer;
}
.t3bc-ns-tab:hover { color: var(--foreground); }
.t3bc-ns-tab.is-active {
  background: var(--accent);
  color: var(--foreground);
}
.t3bc-ns-toast {
  font-size: 0.75rem;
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
.t3bc-ns-section-title { padding: 0 16px; font-size: 1rem; line-height: 1.75rem; font-weight: 600; }
.t3bc-ns-preview-card {
  display: flex;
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
  gap: 32px;
  cursor: pointer;
}
.t3bc-ns-row-text { flex: 1 1 auto; }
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
.t3bc-ns-label {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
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
.t3bc-ns-seg-btn.is-active {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
  color: var(--foreground);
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
  border: 1px solid var(--border);
  background: transparent;
  color: var(--foreground);
  border-radius: 0.75rem;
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
.t3bc-ns-preset-name { font-weight: 500; }
.t3bc-ns-preset-meta { font-size: 0.75rem; line-height: 1rem; color: var(--muted-foreground); }
.t3bc-ns-chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.t3bc-ns-chip {
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  min-height: 24px;
  padding: 0 8px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
}
.t3bc-ns-chip.is-active {
  background: color-mix(in oklab, var(--primary) 16%, transparent);
  border-color: var(--ring);
  color: var(--foreground);
}
.t3bc-ns-input-row {
  display: flex;
  gap: 8px;
}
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
.t3bc-ns-select { width: 100%; }
.t3bc-ns-select option { background: var(--popover); color: var(--foreground); }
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
  font-size: 0.75rem;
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
  border: 1px solid var(--input);
  border-radius: var(--control-radius, 0.5rem);
  background: var(--secondary);
  color: var(--foreground);
  height: 28px;
  padding: 0 10px;
  font-size: 0.875rem;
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
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
}
`
