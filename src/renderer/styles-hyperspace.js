/** Hyperspace and Matrix rain. */
export const HYPERSPACE_CSS = `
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
  font-size: 0.75rem;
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
  font-size: 0.75rem;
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
`
