import { FRAME_COLS, MAX_MINIS, SCENE_ROWS, SCENE_ROW_INDEX } from './sprites.mjs'
import { HEIGHT, WIDTH } from './vendor-engine.mjs'

/**
 * Generate a self-contained HTML preview page showcasing Clawd perched on a realistic
 * T3 Code message box (including 1-4 helper minis + >4 swarm overflow badge) plus a gallery of all scenes.
 */
export function renderPreviewHtml({ mainSheet, minisSheet, size = 100, title = 't3-busy-clawd Preview' }) {
  const scaleFactor = Math.max(50, Math.min(200, Number(size) || 100)) / 100
  const clawdW = Math.round(((WIDTH * 4) / 3) * scaleFactor)
  const clawdH = Math.round(((HEIGHT * 4) / 3) * scaleFactor)
  const minisW = Math.round(((minisSheet.frameWidth * 4) / 3) * scaleFactor)
  const minisRows = minisSheet.rows ?? MAX_MINIS + 1
  const maxMinis = minisSheet.maxMinis ?? MAX_MINIS
  const swarmRow = minisSheet.swarmRow ?? maxMinis
  const swarmSceneRow = SCENE_ROW_INDEX.swarm

  const mainUri = `data:image/png;base64,${mainSheet.png.toString('base64')}`
  const minisUri = `data:image/png;base64,${minisSheet.png.toString('base64')}`

  const buttons = SCENE_ROWS.map(
    (s, i) =>
      `<button type="button" class="pill${i === 0 ? ' active' : ''}" data-row="${i}" data-dur="${s.durationMs}">${s.label}</button>`,
  ).join('')

  const cards = SCENE_ROWS.map(
    (s, i) => `
      <div class="card">
        <div class="stage-mini">
          <div class="sprite" style="--row:${i};--dur:${s.durationMs}ms"></div>
        </div>
        <div class="card-title">${s.label}</div>
        <div class="card-id">${s.id}</div>
      </div>`,
  ).join('')

  return `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${title}</title>
<style>
  :root {
    --bg: #000000;
    --surface: #111111;
    --border: #222222;
    --text: #f5f5f5;
    --muted: #8a8a8f;
    --accent: #346bf1;
    --clawd-w: ${clawdW}px;
    --clawd-h: ${clawdH}px;
    --minis-w: ${minisW}px;
  }
  html:not(.dark) {
    --bg: #fcfcfc;
    --surface: #ffffff;
    --border: #e4e4e7;
    --text: #27272a;
    --muted: #71717b;
    --accent: #1b4ed8;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 20px;
    font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    background: var(--bg);
    color: var(--text);
  }
  .wrap { max-width: 820px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
  h1 { font-size: 18px; margin: 0; font-weight: 600; }
  .sub { font-size: 13px; color: var(--muted); margin-top: 2px; }
  .controls { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
  .pill {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    border-radius: 999px;
    padding: 5px 11px;
    font-size: 12px;
    cursor: pointer;
  }
  .pill.active { background: var(--accent); border-color: var(--accent); color: #fff; }
  .mockup {
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 20px 20px 24px;
    background: var(--bg);
    margin-bottom: 24px;
  }
  .chat-msg {
    font-size: 13px;
    color: var(--muted);
    margin-bottom: 12px;
    line-height: 1.5;
  }
  .chat-msg strong { color: var(--text); font-weight: 500; }
  .composer-space { padding-top: calc(var(--clawd-h) + 12px); }
  .composer-host {
    position: relative;
    border: 1px solid var(--border);
    border-radius: 16px;
    background: var(--surface);
    padding: 14px 16px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.18);
  }
  .composer-host::before {
    content: "";
    position: absolute;
    bottom: 100%;
    right: 14px;
    width: var(--clawd-w);
    height: var(--clawd-h);
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-image: url("${mainUri}");
    background-repeat: no-repeat;
    background-size: calc(var(--clawd-w) * ${FRAME_COLS}) calc(var(--clawd-h) * ${SCENE_ROWS.length});
    background-position-y: calc(var(--clawd-h) * var(--row, 0) * -1);
    animation: stepMain var(--dur, 3200ms) steps(${FRAME_COLS}, end) infinite;
    pointer-events: none;
  }
  .composer-host::after {
    content: "";
    position: absolute;
    bottom: 100%;
    right: calc(14px + var(--clawd-w));
    width: var(--minis-w);
    height: var(--clawd-h);
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-image: url("${minisUri}");
    background-repeat: no-repeat;
    background-size: calc(var(--minis-w) * ${FRAME_COLS}) calc(var(--clawd-h) * ${minisRows});
    background-position-y: calc(var(--clawd-h) * var(--mrow, 0) * -1);
    animation: stepMinis 2400ms steps(${FRAME_COLS}, end) infinite;
    opacity: var(--minis, 0);
    transition: opacity 180ms ease-out;
    pointer-events: none;
  }
  .composer-badge {
    position: absolute;
    bottom: calc(100% + 7px);
    right: calc(14px + var(--clawd-w) + var(--minis-w) + 6px);
    height: 20px;
    padding: 0 7px;
    border-radius: 999px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    font-weight: 700;
    line-height: 20px;
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--accent);
    opacity: 0;
    transition: opacity 180ms ease-out;
    pointer-events: none;
  }
  .composer-badge.on { opacity: 1; }
  .composer-placeholder { color: var(--muted); font-size: 14px; margin-bottom: 12px; }
  .composer-bar { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); }
  .send-btn { background: var(--accent); color: #fff; border: none; border-radius: 999px; width: 28px; height: 28px; font-weight: 700; }
  h2 { font-size: 14px; margin: 0 0 12px; color: var(--muted); font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  .card {
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    padding: 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .stage-mini {
    height: 68px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    border-bottom: 1px solid var(--border);
    width: 100%;
    margin-bottom: 8px;
  }
  .sprite {
    width: 128px;
    height: 64px;
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-image: url("${mainUri}");
    background-repeat: no-repeat;
    background-size: calc(128px * ${FRAME_COLS}) calc(64px * ${SCENE_ROWS.length});
    background-position-y: calc(64px * var(--row) * -1);
    animation: stepCard var(--dur) steps(${FRAME_COLS}, end) infinite;
  }
  .card-title { font-size: 12px; font-weight: 500; text-align: center; }
  .card-id { font-size: 11px; color: var(--muted); font-family: ui-monospace, monospace; }
  @keyframes stepMain { from { background-position-x: 0; } to { background-position-x: calc(var(--clawd-w) * -${FRAME_COLS}); } }
  @keyframes stepMinis { from { background-position-x: 0; } to { background-position-x: calc(var(--minis-w) * -${FRAME_COLS}); } }
  @keyframes stepCard { from { background-position-x: 0; } to { background-position-x: calc(128px * -${FRAME_COLS}); } }
</style>
</head>
<body>
<div class="wrap">
  <div class="header">
    <div>
      <h1>t3-busy-clawd</h1>
      <div class="sub">Authentic samyin999/busy-clawd pixel art inside T3 Code's native theme system</div>
    </div>
    <div style="display:flex;gap:6px;">
      <button type="button" class="pill" id="toggle-theme">Toggle Light/Dark</button>
      <button type="button" class="pill" id="toggle-minis">Subagents: 0</button>
    </div>
  </div>
  <div class="controls" id="scene-buttons">${buttons}</div>
  <div class="mockup">
    <div class="chat-msg"><strong>T3 Code thread</strong> - Click any activity or cycle subagents (0 to 24) to preview 1-4 helper minis and swarm overflow management.</div>
    <div class="composer-space">
      <div class="composer-host" id="composer">
        <span class="composer-badge" id="composer-badge"></span>
        <div class="composer-placeholder">Ask anything, @ to mention files, / for commands...</div>
        <div class="composer-bar">
          <span>t3-busy-clawd · native theme</span>
          <button type="button" class="send-btn" aria-label="Send">↑</button>
        </div>
      </div>
    </div>
  </div>
  <h2>All ${SCENE_ROWS.length} Baked Scenes</h2>
  <div class="grid">${cards}</div>
</div>
<script>
  const composer = document.getElementById('composer');
  const badge = document.getElementById('composer-badge');
  document.getElementById('scene-buttons').addEventListener('click', e => {
    const btn = e.target.closest('button[data-row]');
    if (!btn) return;
    document.querySelectorAll('#scene-buttons .pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    composer.style.setProperty('--row', btn.dataset.row);
    composer.style.setProperty('--dur', btn.dataset.dur + 'ms');
  });
  document.getElementById('toggle-theme').addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
  });
  const COUNTS = [0, 1, 2, 3, 4, 6, 12, 24];
  let idx = 0;
  const minisBtn = document.getElementById('toggle-minis');
  minisBtn.addEventListener('click', () => {
    idx = (idx + 1) % COUNTS.length;
    const count = COUNTS[idx];
    minisBtn.textContent = 'Subagents: ' + count;
    composer.style.setProperty('--minis', count > 0 ? '1' : '0');
    if (count > ${maxMinis}) {
      composer.style.setProperty('--mrow', '${swarmRow}');
      composer.style.setProperty('--row', '${swarmSceneRow}');
      badge.textContent = '+' + (count - ${maxMinis}) + ' (' + count + ')';
      badge.classList.add('on');
    } else {
      if (count > 0) composer.style.setProperty('--mrow', String(count - 1));
      badge.classList.remove('on');
    }
  });
</script>
</body>
</html>`
}
