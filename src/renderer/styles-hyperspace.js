/** Hyperspace and Matrix rain. */
export const HYPERSPACE_CSS = `
.t3bc-backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  mask-image: linear-gradient(transparent, #000 56px);
}
[data-t3bc-backdrop] {
  position: relative;
  isolation: isolate;
}
[data-t3bc-clear] {
  background-color: transparent !important;
}

/* The panel is dark on every theme: it is a window into space */
.t3bc-hyper-panel {
  position: relative;
  width: 100%;
  margin-bottom: 6px;
  border-radius: 12px;
  border: 1px solid rgba(168, 85, 247, 0.5);
  background: linear-gradient(90deg, #150830, #260c48, #130926);
  box-shadow: 0 0 18px rgba(139, 92, 246, 0.2);
  color: #f5f3ff;
  overflow: hidden;
  z-index: 25;
}
.t3bc-hyper-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.t3bc-hyper-head {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
}
.t3bc-hyper-badge {
  font-size: 0.75rem;
  font-weight: 600;
  color: #f3e8ff;
  white-space: nowrap;
}
.t3bc-hyper-collapse {
  border: 1px solid rgba(192, 132, 252, 0.4);
  background: rgba(18, 8, 36, 0.65);
  color: #e9d5ff;
  border-radius: 6px;
  padding: 1px 7px;
  font-size: 0.75rem;
  cursor: pointer;
}
.t3bc-hyper-collapse:hover { background: rgba(88, 28, 135, 0.8); }
.t3bc-hyper-collapse:focus-visible { outline: 2px solid #d8b4fe; outline-offset: 1px; }

.t3bc-hyper-backdrop-rail {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 0 0 12px;
  min-height: 34px;
}
.t3bc-hyper-backdrop-rail[data-collapsed="0"] .t3bc-hyper-head {
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}
.t3bc-hyper-chips {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  gap: 6px;
  padding: 15px 10px 7px 0;
  overflow-x: auto;
  scrollbar-width: none;
}
[data-collapsed="1"] .t3bc-hyper-chips { display: none; }
.t3bc-hyper-chip {
  display: grid;
  grid-template-columns: 26px minmax(0, auto);
  column-gap: 6px;
  align-content: center;
  flex: 0 1 auto;
  min-width: 118px;
  max-width: 190px;
  padding: 3px 7px 3px 4px;
  border-radius: 8px;
  line-height: 1.25;
  background: #1c0e38;
  border: 1px solid rgba(168, 85, 247, 0.45);
}
.t3bc-hyper-chip.is-lead { border-color: rgba(240, 171, 252, 0.7); }
.t3bc-hyper-chip.is-waiting { border-style: dashed; }
.t3bc-hyper-face {
  grid-row: 1 / span 2;
  align-self: end;
  width: 26px;
  height: 26px;
}
.t3bc-hyper-name,
.t3bc-hyper-doing {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
}
.t3bc-hyper-name { font-weight: 500; }
.t3bc-hyper-doing { color: #d8b4fe; }

.t3bc-hyper-stage { height: 148px; }
.t3bc-hyper-stage[data-collapsed="1"] { height: 32px; }
.t3bc-hyper-stage[data-collapsed="1"] .t3bc-hyper-canvas { display: none; }
.t3bc-hyper-stage .t3bc-hyper-head {
  display: flex;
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
`
