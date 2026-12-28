/**
 * Self-contained T3-Code-styled Settings & Wardrobe GUI page for t3-busy-clawd.
 */
export function renderGuiHtml() {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Busy Clawd Settings — T3 Code</title>
<style>
  :root {
    --bg: #000000;
    --sidebar: #08080a;
    --surface: #111114;
    --surface-2: #18181d;
    --border: #23232a;
    --border-hi: #343440;
    --text: #f4f4f6;
    --muted: #8c8c99;
    --accent: #346bf1;
    --accent-hover: #2959d4;
    --accent-soft: rgba(52, 107, 241, 0.16);
    --blue-tag: #38bdf8;
    --red-tag: #f43f5e;
    --hack-tag: #00ff66;
    --radius: 10px;
  }
  html:not(.dark) {
    --bg: #fcfcfc;
    --sidebar: #f6f6f8;
    --surface: #ffffff;
    --surface-2: #f1f1f4;
    --border: #e4e4e7;
    --border-hi: #cbd5e1;
    --text: #18181b;
    --muted: #6e6e7a;
    --accent: #1b4ed8;
    --accent-hover: #1e40af;
    --accent-soft: rgba(27, 78, 216, 0.1);
  }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    background: var(--bg);
    color: var(--text);
    display: flex;
    overflow: hidden;
    font-size: 13px;
  }

  /* Left Settings Rail — mirrors T3 Code's Settings sidebar */
  .rail {
    width: 236px;
    flex: 0 0 236px;
    background: var(--sidebar);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    padding: 16px 10px;
    gap: 4px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 10px 14px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 10px;
  }
  .brand-dot {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #d97757;
    box-shadow: inset 0 -3px 0 #bf5f3e;
    position: relative;
    flex: 0 0 24px;
  }
  .brand-dot::before, .brand-dot::after {
    content: "";
    position: absolute;
    top: 7px;
    width: 3px;
    height: 6px;
    background: #1f1e1d;
  }
  .brand-dot::before { left: 6px; }
  .brand-dot::after { right: 6px; }
  .brand-title { font-weight: 600; font-size: 14px; line-height: 1.2; }
  .brand-sub { font-size: 11px; color: var(--muted); }

  .rail-section {
    font-size: 11px;
    font-weight: 600;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 8px 10px 4px;
  }
  .nav-btn {
    width: 100%;
    text-align: left;
    border: 1px solid transparent;
    background: transparent;
    color: var(--muted);
    padding: 8px 10px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background 120ms, color 120ms;
  }
  .nav-btn:hover { background: var(--surface-2); color: var(--text); }
  .nav-btn.active {
    background: var(--surface);
    color: var(--text);
    border-color: var(--border);
  }
  .nav-pill {
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--muted);
  }
  .rail-footer {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  /* Main pane */
  .main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 22px;
    border-bottom: 1px solid var(--border);
    background: var(--bg);
    flex-wrap: wrap;
  }
  .topbar-left { display: flex; align-items: center; gap: 10px; }
  .topbar h1 { margin: 0; font-size: 15px; font-weight: 600; }
  .budget {
    font-size: 11px;
    color: var(--muted);
    background: var(--surface);
    border: 1px solid var(--border);
    padding: 3px 8px;
    border-radius: 999px;
    font-family: ui-monospace, monospace;
  }
  .topbar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .btn {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .btn:hover { border-color: var(--border-hi); background: var(--surface-2); }
  .btn-primary {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }
  .btn-primary:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
  .btn-danger { color: #f87171; }
  .btn:disabled { opacity: 0.55; cursor: default; }

  .toggle-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--muted);
    cursor: pointer;
    user-select: none;
  }

  .scroll {
    flex: 1;
    overflow-y: auto;
    padding: 18px 22px 36px;
  }
  .container { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }

  /* Live Composer Stage */
  .stage-card {
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px 18px 18px;
    background: var(--stage-bg, #050507);
    position: relative;
    overflow: hidden;
  }
  .stage-card.scanlines {
    background-image: repeating-linear-gradient(0deg, rgba(0,255,102,0.03) 0 1px, transparent 1px 3px);
  }
  .stage-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
    flex-wrap: wrap;
  }
  .stage-pills { display: flex; gap: 5px; flex-wrap: wrap; }
  .chip {
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--muted);
    border-radius: 999px;
    padding: 3px 9px;
    font-size: 11px;
    cursor: pointer;
  }
  .chip:hover { color: var(--text); border-color: var(--border-hi); }
  .chip.active { background: var(--accent); border-color: var(--accent); color: #fff; }

  .composer-space { padding-top: 96px; }
  .composer-mock {
    position: relative;
    border-radius: 14px;
    border: 1px solid var(--stage-border, #26262e);
    background: var(--stage-surface, #111114);
    padding: 12px 14px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.28);
  }
  .composer-mock::before {
    content: "";
    position: absolute;
    bottom: 100%;
    right: 14px;
    width: var(--prev-w, 128px);
    height: var(--prev-h, 64px);
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-image: var(--main-url);
    background-repeat: no-repeat;
    background-size: calc(var(--prev-w, 128px) * 16) calc(var(--prev-h, 64px) * 15);
    background-position-y: calc(var(--prev-h, 64px) * var(--prev-row, 0) * -1);
    animation: prevMain var(--prev-dur, 3200ms) steps(16, end) infinite;
    pointer-events: none;
  }
  .composer-mock.pos-left::before { left: 14px; right: auto; }
  .composer-mock.pos-center::before { left: 50%; right: auto; transform: translateX(-50%); }
  .composer-mock::after {
    content: "";
    position: absolute;
    bottom: 100%;
    right: calc(14px + var(--prev-w, 128px));
    width: var(--prev-mw, 152px);
    height: var(--prev-h, 64px);
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-image: var(--minis-url);
    background-repeat: no-repeat;
    background-size: calc(var(--prev-mw, 152px) * 16) calc(var(--prev-h, 64px) * 3);
    background-position-y: calc(var(--prev-h, 64px) * var(--prev-mrow, 0) * -1);
    animation: prevMinis 2400ms steps(16, end) infinite;
    opacity: var(--prev-minis, 0);
    transition: opacity 160ms;
    pointer-events: none;
  }
  .composer-mock.pos-left::after { left: calc(14px + var(--prev-w, 128px)); right: auto; }
  .composer-mock.pos-center::after { left: calc(50% - var(--prev-w, 128px) / 2 - var(--prev-mw, 152px)); right: auto; }
  @keyframes prevMain { from { background-position-x: 0; } to { background-position-x: calc(var(--prev-w, 128px) * -16); } }
  @keyframes prevMinis { from { background-position-x: 0; } to { background-position-x: calc(var(--prev-mw, 152px) * -16); } }

  .composer-mock-text { color: var(--stage-muted, #81818a); font-size: 13px; margin-bottom: 10px; }
  .composer-mock-foot { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: var(--stage-muted, #81818a); }
  .composer-mock-send {
    width: 24px; height: 24px; border-radius: 999px;
    background: var(--stage-accent, #346bf1); color: #fff;
    display: grid; place-items: center; font-weight: 700;
  }

  /* Panels */
  .panel { display: none; flex-direction: column; gap: 14px; }
  .panel.active { display: flex; }

  .section-card {
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .row-between { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .section-title { font-size: 13px; font-weight: 600; margin: 0; }
  .section-desc { font-size: 12px; color: var(--muted); margin: 2px 0 0; }

  .tabs { display: flex; gap: 6px; flex-wrap: wrap; }
  .tab {
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--muted);
    padding: 5px 11px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
  }
  .tab.active { background: var(--accent-soft); color: var(--text); border-color: var(--accent); }

  .search-input, .text-input, select {
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text);
    padding: 6px 10px;
    border-radius: 8px;
    font-size: 12px;
    outline: none;
  }
  .search-input:focus, .text-input:focus, select:focus { border-color: var(--accent); }

  /* Wardrobe Visual Grid */
  .item-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(122px, 1fr));
    gap: 8px;
  }
  .item-card {
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--bg);
    padding: 8px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    position: relative;
    transition: border-color 120ms, transform 80ms;
  }
  .item-card:hover { border-color: var(--border-hi); transform: translateY(-1px); }
  .item-card.selected { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); background: var(--accent-soft); }
  .thumb {
    width: 66px;
    height: 72px;
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-repeat: no-repeat;
  }
  .crew-thumb {
    width: 112px;
    height: 56px;
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-repeat: no-repeat;
  }
  .item-name { font-size: 11px; font-weight: 500; text-align: center; line-height: 1.25; }
  .item-id { font-size: 10px; color: var(--muted); font-family: ui-monospace, monospace; }
  .badge {
    position: absolute;
    top: 5px;
    right: 5px;
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
    padding: 1px 5px;
    border-radius: 4px;
    letter-spacing: 0.03em;
  }
  .badge-blue-team { background: rgba(56,189,248,0.18); color: #38bdf8; border: 1px solid rgba(56,189,248,0.4); }
  .badge-red-team { background: rgba(244,63,94,0.18); color: #fb7185; border: 1px solid rgba(244,63,94,0.4); }
  .badge-hacked { background: rgba(0,255,102,0.15); color: #00ff66; border: 1px solid rgba(0,255,102,0.4); }

  .preset-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(195px, 1fr)); gap: 10px; }
  .preset-card {
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--bg);
    padding: 12px;
    cursor: pointer;
    text-align: left;
    color: var(--text);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .preset-card:hover { border-color: var(--border-hi); }
  .preset-card.selected { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
  .swatches { display: flex; gap: 4px; }
  .swatch { width: 16px; height: 16px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15); }

  .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .field label { font-size: 12px; font-weight: 500; color: var(--muted); }

  .toast {
    position: fixed;
    bottom: 18px;
    right: 22px;
    background: var(--surface);
    border: 1px solid var(--border-hi);
    color: var(--text);
    padding: 9px 14px;
    border-radius: 10px;
    font-size: 12px;
    box-shadow: 0 10px 28px rgba(0,0,0,0.45);
    opacity: 0;
    transform: translateY(8px);
    transition: opacity 150ms, transform 150ms;
    pointer-events: none;
    z-index: 99;
  }
  .toast.show { opacity: 1; transform: translateY(0); }

  .status-dot { width: 8px; height: 8px; border-radius: 999px; display: inline-block; background: #64748b; }
  .status-dot.on { background: #22c55e; box-shadow: 0 0 8px rgba(34,197,94,0.65); }

  @media (max-width: 740px) {
    body { flex-direction: column; overflow: auto; }
    .rail { width: 100%; flex: none; flex-direction: row; overflow-x: auto; border-right: none; border-bottom: 1px solid var(--border); padding: 8px; }
    .brand, .rail-section, .rail-footer { display: none; }
    .nav-btn { width: auto; white-space: nowrap; }
  }
</style>
</head>
<body>
  <aside class="rail">
    <div class="brand">
      <div class="brand-dot"></div>
      <div>
        <div class="brand-title">Busy Clawd</div>
        <div class="brand-sub">T3 Code Settings</div>
      </div>
    </div>
    <div class="rail-section">Customize</div>
    <button class="nav-btn active" data-panel="wardrobe"><span>Wardrobe</span><span class="nav-pill" id="pill-wardrobe">...</span></button>
    <button class="nav-btn" data-panel="scenes"><span>Scenes &amp; Idles</span><span class="nav-pill">15</span></button>
    <button class="nav-btn" data-panel="theme"><span>Theme &amp; FX</span><span class="nav-pill" id="pill-theme">stock</span></button>
    <div class="rail-section">Live Sync</div>
    <button class="nav-btn" data-panel="watcher"><span>Live Watcher</span><span class="nav-pill" id="pill-watcher">off</span></button>
    <div class="rail-footer">
      <button class="btn" id="btn-ui-mode" style="justify-content:center;">Light / Dark UI</button>
      <button class="btn btn-danger" id="btn-revert" style="justify-content:center;">Revert Stock T3</button>
    </div>
  </aside>

  <main class="main">
    <header class="topbar">
      <div class="topbar-left">
        <h1 id="page-title">Wardrobe</h1>
        <span class="budget" id="budget-label">Loading...</span>
      </div>
      <div class="topbar-actions">
        <label class="toggle-label"><input type="checkbox" id="chk-auto-apply" checked /> Auto-apply to T3 Code</label>
        <button class="btn" id="btn-export">Export JSON</button>
        <button class="btn btn-primary" id="btn-apply">Apply to T3 Code</button>
      </div>
    </header>

    <div class="scroll">
      <div class="container">
        <!-- Live Animated Composer Preview -->
        <section class="stage-card" id="stage-card">
          <div class="stage-bar">
            <div class="stage-pills" id="stage-scenes"></div>
            <div class="stage-pills">
              <button class="chip" id="btn-stage-minis">Minis: 3</button>
              <button class="chip" id="btn-clear-look">Undress</button>
            </div>
          </div>
          <div class="composer-space">
            <div class="composer-mock" id="composer-mock">
              <div class="composer-mock-text">Ask anything, @ to mention files, / for commands...</div>
              <div class="composer-mock-foot">
                <span id="stage-caption">Busy Clawd · Live Preview</span>
                <div class="composer-mock-send">↑</div>
              </div>
            </div>
          </div>
        </section>

        <!-- PANEL: WARDROBE -->
        <section class="panel active" id="panel-wardrobe">
          <div class="section-card">
            <div class="row-between">
              <div>
                <h2 class="section-title">Dress Who</h2>
                <p class="section-desc">Customize Clawd himself or any of his 5 subagent helper minis.</p>
              </div>
              <div class="tabs" id="who-tabs">
                <button class="tab active" data-who="-1">Clawd</button>
                <button class="tab" data-who="0">Mini 1</button>
                <button class="tab" data-who="1">Mini 2</button>
                <button class="tab" data-who="2">Mini 3</button>
                <button class="tab" data-who="3">Mini 4</button>
                <button class="tab" data-who="4">Mini 5</button>
              </div>
            </div>
          </div>

          <div class="section-card">
            <div class="row-between">
              <div class="tabs" id="slot-tabs">
                <button class="tab active" data-slot="crews">Crews</button>
                <button class="tab" data-slot="hat">Hats</button>
                <button class="tab" data-slot="clothes">Clothes</button>
                <button class="tab" data-slot="accessory">Accessories</button>
                <button class="tab" data-slot="favorites">Favorites</button>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <div class="tabs" id="cat-filters">
                  <button class="chip active" data-cat="all">All</button>
                  <button class="chip" data-cat="cyber">Cyber</button>
                  <button class="chip" data-cat="blue-team">Blue Team</button>
                  <button class="chip" data-cat="red-team">Red Team</button>
                  <button class="chip" data-cat="hacked">Hacked</button>
                </div>
                <input class="search-input" id="wardrobe-search" type="search" placeholder="Search items..." />
              </div>
            </div>
            <div id="wardrobe-grid" class="item-grid"></div>
          </div>
        </section>

        <!-- PANEL: SCENES & IDLES -->
        <section class="panel" id="panel-scenes">
          <div class="section-card">
            <h2 class="section-title">Computer &amp; Idle Antic</h2>
            <p class="section-desc">Choose which desk/computer Clawd works at and what idle animation he loops while waiting.</p>
            <div class="form-grid">
              <div class="field">
                <label for="sel-computer">Computer Style</label>
                <select id="sel-computer"></select>
              </div>
              <div class="field">
                <label for="sel-idle">Idle Antic (27 upstream idles)</label>
                <select id="sel-idle"></select>
              </div>
              <div class="field">
                <label>Helper Minis (Subagents)</label>
                <label class="toggle-label" style="margin-top:6px;">
                  <input type="checkbox" id="chk-show-minis" checked /> Show up to 3 mini Clawds beside him
                </label>
              </div>
            </div>
          </div>
        </section>

        <!-- PANEL: THEME & FX -->
        <section class="panel" id="panel-theme">
          <div class="section-card">
            <div>
              <h2 class="section-title">Quick Theme Presets</h2>
              <p class="section-desc">Switch full T3 Code palette + matching cyber crew + sprite FX in one click, or customize each below.</p>
            </div>
            <div class="preset-grid" id="preset-grid"></div>
          </div>

          <div class="section-card">
            <h2 class="section-title">Appearance, Sprite FX &amp; Placement</h2>
            <div class="form-grid">
              <div class="field">
                <label for="sel-base">Base T3 Code Theme</label>
                <select id="sel-base"></select>
              </div>
              <div class="field">
                <label for="sel-fx">Sprite Color &amp; Glitch FX</label>
                <select id="sel-fx"></select>
              </div>
              <div class="field">
                <label for="rng-size">Clawd Size: <strong id="lbl-size">100%</strong></label>
                <input id="rng-size" type="range" min="60" max="175" step="5" value="100" />
              </div>
              <div class="field">
                <label for="sel-pos">Position on Message Box</label>
                <select id="sel-pos">
                  <option value="right">Right (classic)</option>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                </select>
              </div>
              <div class="field">
                <label for="sel-scale">Sprite Precision</label>
                <select id="sel-scale">
                  <option value="2">2x Half-pixel sharp (recommended)</option>
                  <option value="1">1x Compact (smaller CSS)</option>
                </select>
              </div>
              <div class="field">
                <label for="inp-theme-id">Published Theme ID</label>
                <input class="text-input" id="inp-theme-id" value="t3-busy-clawd" />
              </div>
              <div class="field">
                <label for="inp-theme-name">Display Name in T3 Code</label>
                <input class="text-input" id="inp-theme-name" value="Busy Clawd" />
              </div>
            </div>
          </div>
        </section>

        <!-- PANEL: LIVE WATCHER -->
        <section class="panel" id="panel-watcher">
          <div class="section-card">
            <div class="row-between">
              <div>
                <h2 class="section-title"><span class="status-dot" id="watcher-dot"></span> Live Companion Watcher</h2>
                <p class="section-desc">Reads local statev2.sqlite (read-only) for exact MCP tools, exact subagent count, turn-complete celebrations, idle sleep, and usage limits.</p>
              </div>
              <button class="btn btn-primary" id="btn-toggle-watcher">Start Watcher</button>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="inp-sleep-sec">Idle Nap Timeout (seconds, 0 = off)</label>
                <input class="text-input" id="inp-sleep-sec" type="number" min="0" step="30" value="300" />
              </div>
              <div class="field">
                <label>Usage Limits Check</label>
                <label class="toggle-label" style="margin-top:6px;">
                  <input type="checkbox" id="chk-usage" checked /> Sleep when t3 usage limits hit 0%
                </label>
              </div>
            </div>
            <div class="section-desc" id="watcher-readout">Status: Stopped (standalone pure-CSS :has() mode active)</div>
          </div>
        </section>
      </div>
    </div>
  </main>

  <div class="toast" id="toast"></div>

<script>
const state = {
  catalog: null,
  config: null,
  who: -1, // -1 = Clawd, 0..4 = Mini 1..5
  slot: 'crews',
  cat: 'all',
  search: '',
  stageScene: 2, // default preview: command
  stageMinis: 3,
  previewTimer: null,
  watcher: { running: false, scene: null, minis: 0 },
};

const QUICK_SCENES = ['idle', 'think', 'command', 'code', 'web', 'team', 'compact', 'shielded', 'done', 'sleep'];
const PRESET_SWATCHES = {
  default: ['#000000', '#111111', '#346bf1', '#d97757'],
  'blue-team': ['#050a14', '#0c1629', '#38bdf8', '#2563eb'],
  'red-team': ['#0a0507', '#150a0f', '#f43f5e', '#e11d48'],
  hacked: ['#030804', '#07140a', '#00ff66', '#16a34a'],
};
const BASE_STAGE_COLORS = {
  't3-code': { bg: '#050507', surface: '#111114', border: '#23232a', muted: '#85858f', accent: '#346bf1' },
  't3-code-light': { bg: '#f8f8fa', surface: '#ffffff', border: '#e4e4e7', muted: '#71717b', accent: '#1b4ed8' },
  'blue-team': { bg: '#050a14', surface: '#0c1629', border: '#1c355c', muted: '#7d98bc', accent: '#2563eb' },
  'red-team': { bg: '#0a0507', surface: '#170c11', border: '#3a1a27', muted: '#a67b86', accent: '#e11d48' },
  hacked: { bg: '#030804', surface: '#07140a', border: '#164223', muted: '#619c71', accent: '#00e65c', scanlines: true },
  't3-chat': { bg: '#1b111c', surface: '#241826', border: '#3d2842', muted: '#b597ba', accent: '#a23b68' },
  grove: { bg: '#141d19', surface: '#1b2621', border: '#2d3f36', muted: '#93b0a0', accent: '#6cc997' },
  ocean: { bg: '#101720', surface: '#161f29', border: '#26374a', muted: '#8ea8c4', accent: '#69b0f2' },
  ember: { bg: '#1b1410', surface: '#241c17', border: '#3d2f26', muted: '#b59c8b', accent: '#e09a52' },
  iris: { bg: '#171320', surface: '#1e1a28', border: '#322b44', muted: '#a69bc2', accent: '#a985f5' },
};

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2400);
}

async function api(path, body) {
  const res = await fetch(path, body !== undefined
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : undefined);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function currentLook() {
  return state.who === -1 ? state.config.him : state.config.minis[state.who];
}

function updateStagePalette() {
  const stage = document.getElementById('stage-card');
  const mock = document.getElementById('composer-mock');
  const c = BASE_STAGE_COLORS[state.config.base] || BASE_STAGE_COLORS['t3-code'];
  stage.style.setProperty('--stage-bg', c.bg);
  stage.style.setProperty('--stage-surface', c.surface);
  stage.style.setProperty('--stage-border', c.border);
  stage.style.setProperty('--stage-muted', c.muted);
  stage.style.setProperty('--stage-accent', c.accent);
  stage.classList.toggle('scanlines', Boolean(c.scanlines));

  const factor = (Number(state.config.size) || 100) / 100;
  mock.style.setProperty('--prev-w', Math.round(128 * factor) + 'px');
  mock.style.setProperty('--prev-h', Math.round(64 * factor) + 'px');
  mock.style.setProperty('--prev-mw', Math.round(152 * factor) + 'px');
  mock.classList.remove('pos-left', 'pos-center');
  if (state.config.position === 'left') mock.classList.add('pos-left');
  if (state.config.position === 'center') mock.classList.add('pos-center');

  const showM = state.config.showMinis && state.stageMinis > 0;
  mock.style.setProperty('--prev-minis', showM ? '1' : '0');
  mock.style.setProperty('--prev-mrow', String(Math.max(0, state.stageMinis - 1)));
  document.getElementById('btn-stage-minis').textContent = 'Minis: ' + (state.config.showMinis ? state.stageMinis : 'off');
  document.getElementById('pill-theme').textContent = state.config.base;
}

async function refreshPreview(autoApply) {
  updateStagePalette();
  try {
    const res = await api('/api/preview', state.config);
    const mock = document.getElementById('composer-mock');
    mock.style.setProperty('--main-url', 'url("data:image/png;base64,' + res.mainBase64 + '")');
    mock.style.setProperty('--minis-url', 'url("data:image/png;base64,' + res.minisBase64 + '")');
    const kb = (res.stats.cssLength / 1000).toFixed(1);
    document.getElementById('budget-label').textContent = kb + ' / 100 KB · ' + res.stats.scale + 'x';
    const look = state.config.him || {};
    const parts = [look.hat, look.clothes, look.accessory].filter(Boolean);
    document.getElementById('stage-caption').textContent =
      state.config.name + ' · ' + (parts.length ? parts.join(' + ') : 'Classic') + ' · fx: ' + state.config.fx;
    if (autoApply && state.config.autoApply) {
      await applyTheme(true);
    }
  } catch (err) {
    toast('Preview error: ' + err.message);
  }
}

function scheduleRefresh(autoApply = true) {
  clearTimeout(state.previewTimer);
  state.previewTimer = setTimeout(() => refreshPreview(autoApply), 90);
}

async function applyTheme(silent = false) {
  const btn = document.getElementById('btn-apply');
  btn.disabled = true;
  try {
    const res = await api('/api/apply', state.config);
    if (!silent) toast('Applied "' + res.name + '" to T3 Code!');
    else toast('Hot-reloaded T3 Code (' + res.themeId + ')');
  } catch (err) {
    toast('Apply failed: ' + err.message);
  } finally {
    btn.disabled = false;
  }
}

function renderWardrobeGrid() {
  const grid = document.getElementById('wardrobe-grid');
  grid.innerHTML = '';
  const q = state.search.trim().toLowerCase();
  const cat = state.cat;

  const matchesFilter = item => {
    if (cat === 'cyber' && !item.category) return false;
    if (cat !== 'all' && cat !== 'cyber' && item.category !== cat) return false;
    if (q && !item.id.toLowerCase().includes(q) && !item.name.toLowerCase().includes(q)) return false;
    return true;
  };

  if (state.slot === 'favorites') {
    const saveCard = document.createElement('button');
    saveCard.className = 'item-card';
    saveCard.innerHTML = '<div style="height:56px;display:grid;place-items:center;font-size:24px;color:var(--accent)">+</div><div class="item-name">Save current outfit</div><div class="item-id">to favorites</div>';
    saveCard.onclick = async () => {
      const label = prompt('Name this favorite look:', state.config.crew || 'Custom Look');
      if (!label) return;
      const res = await api('/api/favorites', {
        action: 'save',
        favorite: { id: 'fav-' + Date.now(), name: label, him: state.config.him, minis: state.config.minis, fx: state.config.fx },
      });
      state.config.favorites = res.favorites;
      renderWardrobeGrid();
      toast('Saved favorite "' + label + '"');
    };
    grid.appendChild(saveCard);

    for (const fav of state.config.favorites || []) {
      const card = document.createElement('div');
      card.className = 'item-card';
      const summary = [fav.him?.hat, fav.him?.clothes, fav.him?.accessory].filter(Boolean).join(', ') || 'Classic';
      card.innerHTML =
        '<div class="item-name" style="margin-top:8px;">' + fav.name + '</div>' +
        '<div class="item-id">' + summary + '</div>' +
        '<div style="display:flex;gap:4px;margin-top:6px;"><button class="chip active" data-load>Wear</button><button class="chip" data-del>Del</button></div>';
      card.querySelector('[data-load]').onclick = () => {
        state.config.him = structuredClone(fav.him || {});
        state.config.minis = structuredClone(fav.minis || [{},{},{},{},{}]);
        if (fav.fx) state.config.fx = fav.fx;
        syncFormControls();
        scheduleRefresh(true);
      };
      card.querySelector('[data-del]').onclick = async () => {
        const res = await api('/api/favorites', { action: 'delete', id: fav.id });
        state.config.favorites = res.favorites;
        renderWardrobeGrid();
      };
      grid.appendChild(card);
    }
    return;
  }

  if (state.slot === 'crews') {
    const crews = state.catalog.crews.filter(matchesFilter);
    const total = state.catalog.crews.length;
    crews.forEach(crew => {
      const card = document.createElement('button');
      card.className = 'item-card' + (state.config.crew === crew.id ? ' selected' : '');
      const badge = crew.category ? '<span class="badge badge-' + crew.category + '">' + crew.category.replace('-team', '') + '</span>' : '';
      card.innerHTML =
        badge +
        '<div class="crew-thumb" style="background-image:url(/api/thumbs/crews);background-size:' + (112 * total) + 'px 56px;background-position:-' + (112 * crew.thumbIndex) + 'px 0;"></div>' +
        '<div class="item-name">' + crew.name + '</div>' +
        '<div class="item-id">' + crew.id + '</div>';
      card.onclick = () => {
        state.config.crew = crew.id;
        state.config.him = structuredClone(crew.him);
        state.config.minis = structuredClone(crew.minis);
        renderWardrobeGrid();
        scheduleRefresh(true);
      };
      grid.appendChild(card);
    });
    return;
  }

  // Individual slot: hat, clothes, accessory
  const look = currentLook();
  const list = state.catalog[state.slot];
  const total = list.length;

  // "None" clear option
  if (!q && cat === 'all') {
    const noneCard = document.createElement('button');
    noneCard.className = 'item-card' + (!look[state.slot] ? ' selected' : '');
    noneCard.innerHTML = '<div style="height:72px;display:grid;place-items:center;color:var(--muted);font-size:18px;">∅</div><div class="item-name">None</div><div class="item-id">clear slot</div>';
    noneCard.onclick = () => {
      delete look[state.slot];
      state.config.crew = '';
      renderWardrobeGrid();
      scheduleRefresh(true);
    };
    grid.appendChild(noneCard);
  }

  list.filter(matchesFilter).forEach(item => {
    const card = document.createElement('button');
    card.className = 'item-card' + (look[state.slot] === item.id ? ' selected' : '');
    const badge = item.category ? '<span class="badge badge-' + item.category + '">' + item.category.replace('-team', '') + '</span>' : '';
    card.innerHTML =
      badge +
      '<div class="thumb" style="background-image:url(/api/thumbs/' + state.slot + ');background-size:' + (66 * total) + 'px 72px;background-position:-' + (66 * item.thumbIndex) + 'px 0;"></div>' +
      '<div class="item-name">' + item.name + '</div>' +
      '<div class="item-id">' + item.id + '</div>';
    card.onclick = () => {
      look[state.slot] = item.id;
      state.config.crew = '';
      renderWardrobeGrid();
      scheduleRefresh(true);
    };
    grid.appendChild(card);
  });
}

function renderPresets() {
  const grid = document.getElementById('preset-grid');
  grid.innerHTML = '';
  for (const p of state.catalog.presets) {
    const sw = (PRESET_SWATCHES[p.id] || ['#000', '#222', '#346bf1', '#d97757'])
      .map(col => '<span class="swatch" style="background:' + col + '"></span>')
      .join('');
    const card = document.createElement('button');
    card.className = 'preset-card' + (state.config.base === p.base && state.config.fx === p.fx ? ' selected' : '');
    card.innerHTML =
      '<div class="swatches">' + sw + '</div>' +
      '<div style="font-weight:600;font-size:13px;">' + p.name + '</div>' +
      '<div class="item-id">base: ' + p.base + ' · fx: ' + p.fx + '</div>';
    card.onclick = () => {
      state.config.themeId = p.themeId;
      state.config.name = p.name;
      state.config.base = p.base;
      state.config.fx = p.fx;
      if (p.crew) {
        const crewObj = state.catalog.crews.find(c => c.id === p.crew);
        if (crewObj) {
          state.config.crew = crewObj.id;
          state.config.him = structuredClone(crewObj.him);
          state.config.minis = structuredClone(crewObj.minis);
        }
      } else {
        state.config.crew = '';
        state.config.him = {};
        state.config.minis = [{},{},{},{},{}];
      }
      syncFormControls();
      renderPresets();
      renderWardrobeGrid();
      scheduleRefresh(true);
    };
    grid.appendChild(card);
  }
}

function syncFormControls() {
  document.getElementById('sel-computer').value = String(state.config.computer ?? 0);
  document.getElementById('sel-idle').value = state.config.idle ?? 'default';
  document.getElementById('chk-show-minis').checked = Boolean(state.config.showMinis);
  document.getElementById('sel-base').value = state.config.base ?? 't3-code';
  document.getElementById('sel-fx').value = state.config.fx ?? 'none';
  document.getElementById('rng-size').value = String(state.config.size ?? 100);
  document.getElementById('lbl-size').textContent = (state.config.size ?? 100) + '%';
  document.getElementById('sel-pos').value = state.config.position ?? 'right';
  document.getElementById('sel-scale').value = String(state.config.scale ?? 2);
  document.getElementById('inp-theme-id').value = state.config.themeId ?? 't3-busy-clawd';
  document.getElementById('inp-theme-name').value = state.config.name ?? 'Busy Clawd';
  document.getElementById('chk-auto-apply').checked = Boolean(state.config.autoApply);
}

function updateWatcherUi(w) {
  state.watcher = w;
  document.getElementById('watcher-dot').classList.toggle('on', w.running);
  document.getElementById('pill-watcher').textContent = w.running ? 'live' : 'off';
  document.getElementById('btn-toggle-watcher').textContent = w.running ? 'Stop Watcher' : 'Start Watcher';
  document.getElementById('watcher-readout').textContent = w.running
    ? 'Live: scene=' + (w.scene || 'idle') + ', running subagents=' + (w.minis || 0) + ' (theme: ' + (w.themeId || state.config.themeId) + ')'
    : 'Status: Stopped (standalone pure-CSS :has() mode active)';
}

async function init() {
  const [catalog, st] = await Promise.all([api('/api/catalog'), api('/api/state')]);
  state.catalog = catalog;
  state.config = st.config;
  updateWatcherUi(st.watcher);

  document.getElementById('pill-wardrobe').textContent = String(catalog.hat.length + catalog.clothes.length + catalog.accessory.length);

  // Stage scene buttons
  const stageScenes = document.getElementById('stage-scenes');
  catalog.scenes.forEach((s, idx) => {
    if (!QUICK_SCENES.includes(s.id)) return;
    const b = document.createElement('button');
    b.className = 'chip' + (idx === state.stageScene ? ' active' : '');
    b.textContent = s.label;
    b.onclick = () => {
      state.stageScene = idx;
      stageScenes.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      const mock = document.getElementById('composer-mock');
      mock.style.setProperty('--prev-row', String(idx));
      mock.style.setProperty('--prev-dur', s.durationMs + 'ms');
    };
    stageScenes.appendChild(b);
  });
  document.getElementById('composer-mock').style.setProperty('--prev-row', String(state.stageScene));

  // Populate selects
  const selComp = document.getElementById('sel-computer');
  catalog.computers.forEach(c => selComp.add(new Option(c.id + ': ' + c.name, String(c.id))));
  const selIdle = document.getElementById('sel-idle');
  selIdle.add(new Option('Default (blink + look around)', 'default'));
  selIdle.add(new Option('Calm stand only', 'stand'));
  catalog.idles.forEach(i => selIdle.add(new Option(i.name + ' (' + i.id + ')', i.id)));
  const selBase = document.getElementById('sel-base');
  catalog.bases.forEach(b => selBase.add(new Option(b, b)));
  const selFx = document.getElementById('sel-fx');
  catalog.fx.forEach(f => selFx.add(new Option(f, f)));

  syncFormControls();
  renderPresets();
  renderWardrobeGrid();
  await refreshPreview(false);

  // Navigation rail
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('panel-' + btn.dataset.panel).classList.add('active');
      document.getElementById('page-title').textContent = btn.firstChild.textContent;
    };
  });

  // Who tabs
  document.querySelectorAll('#who-tabs .tab').forEach(tab => {
    tab.onclick = () => {
      state.who = Number(tab.dataset.who);
      document.querySelectorAll('#who-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      if (state.who >= 0 && state.slot === 'crews') {
        state.slot = 'hat';
        document.querySelectorAll('#slot-tabs .tab').forEach(t => t.classList.toggle('active', t.dataset.slot === 'hat'));
      }
      renderWardrobeGrid();
    };
  });

  // Slot tabs
  document.querySelectorAll('#slot-tabs .tab').forEach(tab => {
    tab.onclick = () => {
      state.slot = tab.dataset.slot;
      document.querySelectorAll('#slot-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderWardrobeGrid();
    };
  });

  // Category filters
  document.querySelectorAll('#cat-filters .chip').forEach(chip => {
    chip.onclick = () => {
      state.cat = chip.dataset.cat;
      document.querySelectorAll('#cat-filters .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderWardrobeGrid();
    };
  });

  document.getElementById('wardrobe-search').oninput = e => {
    state.search = e.target.value;
    renderWardrobeGrid();
  };

  document.getElementById('btn-stage-minis').onclick = () => {
    state.stageMinis = (state.stageMinis + 1) % 4;
    updateStagePalette();
  };
  document.getElementById('btn-clear-look').onclick = () => {
    if (state.who === -1) state.config.him = {};
    else state.config.minis[state.who] = {};
    state.config.crew = '';
    renderWardrobeGrid();
    scheduleRefresh(true);
  };

  // Controls
  selComp.onchange = e => { state.config.computer = Number(e.target.value); scheduleRefresh(true); };
  selIdle.onchange = e => { state.config.idle = e.target.value; scheduleRefresh(true); };
  document.getElementById('chk-show-minis').onchange = e => { state.config.showMinis = e.target.checked; scheduleRefresh(true); };
  selBase.onchange = e => { state.config.base = e.target.value; renderPresets(); scheduleRefresh(true); };
  selFx.onchange = e => { state.config.fx = e.target.value; renderPresets(); scheduleRefresh(true); };
  document.getElementById('rng-size').oninput = e => {
    state.config.size = Number(e.target.value);
    document.getElementById('lbl-size').textContent = state.config.size + '%';
    scheduleRefresh(true);
  };
  document.getElementById('sel-pos').onchange = e => { state.config.position = e.target.value; scheduleRefresh(true); };
  document.getElementById('sel-scale').onchange = e => { state.config.scale = Number(e.target.value); scheduleRefresh(true); };
  document.getElementById('inp-theme-id').onchange = e => { state.config.themeId = e.target.value.trim() || 't3-busy-clawd'; };
  document.getElementById('inp-theme-name').onchange = e => { state.config.name = e.target.value.trim() || 'Busy Clawd'; };
  document.getElementById('chk-auto-apply').onchange = e => { state.config.autoApply = e.target.checked; };

  document.getElementById('btn-apply').onclick = () => applyTheme(false);
  document.getElementById('btn-export').onclick = async () => {
    const res = await api('/api/export', state.config);
    const blob = new Blob([JSON.stringify(res.theme, null, 2) + '\\n'], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (state.config.themeId || 't3-busy-clawd') + '.json';
    a.click();
    toast('Downloaded ' + a.download);
  };
  document.getElementById('btn-revert').onclick = async () => {
    await api('/api/uninstall', { themeId: state.config.themeId });
    toast('Reverted T3 Code to stock theme');
  };
  document.getElementById('btn-ui-mode').onclick = () => {
    document.documentElement.classList.toggle('dark');
  };
  document.getElementById('btn-toggle-watcher').onclick = async () => {
    const action = state.watcher.running ? 'stop' : 'start';
    const res = await api('/api/watcher', {
      action,
      themeId: state.config.themeId,
      sleepAfterSec: Number(document.getElementById('inp-sleep-sec').value) || 0,
      checkUsage: document.getElementById('chk-usage').checked,
    });
    updateWatcherUi(res);
    toast(res.running ? 'Live watcher started' : 'Live watcher stopped');
  };

  setInterval(async () => {
    if (!state.watcher.running) return;
    try {
      const st2 = await api('/api/state');
      updateWatcherUi(st2.watcher);
    } catch {}
  }, 1500);
}

init().catch(err => toast('Failed to initialize: ' + err.message));
</script>
</body>
</html>`
}
