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
    background-size: calc(var(--prev-w, 128px) * 16) calc(var(--prev-h, 64px) * var(--prev-rows, 16));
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
    width: var(--prev-mw, 203px);
    height: var(--prev-h, 64px);
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    background-image: var(--minis-url);
    background-repeat: no-repeat;
    background-size: calc(var(--prev-mw, 203px) * 16) calc(var(--prev-h, 64px) * var(--prev-mrows, 5));
    background-position-y: calc(var(--prev-h, 64px) * var(--prev-mrow, 0) * -1);
    animation: prevMinis 2400ms steps(16, end) infinite;
    opacity: var(--prev-minis, 0);
    transition: opacity 160ms;
    pointer-events: none;
  }
  .composer-mock.pos-left::after { left: calc(14px + var(--prev-w, 128px)); right: auto; }
  .composer-mock.pos-center::after { left: calc(50% - var(--prev-w, 128px) / 2 - var(--prev-mw, 203px)); right: auto; }
  .composer-badge {
    position: absolute;
    bottom: calc(100% + 7px);
    right: calc(14px + var(--prev-w, 128px) + var(--prev-mw, 203px) + 6px);
    height: 20px;
    padding: 0 7px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    font-weight: 700;
    line-height: 1;
    white-space: nowrap;
    background: var(--stage-surface, #111114);
    color: var(--text);
    border: 1px solid var(--stage-accent, #346bf1);
    box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    opacity: 0;
    transition: opacity 160ms;
    pointer-events: none;
  }
  .composer-badge.on { opacity: 1; }
  .composer-mock.pos-left .composer-badge { left: calc(14px + var(--prev-w, 128px) + var(--prev-mw, 203px) + 6px); right: auto; }
  .composer-mock.pos-center .composer-badge { left: calc(50% - var(--prev-w, 128px) / 2 - var(--prev-mw, 203px) - 6px); right: auto; transform: translateX(-100%); }
  .composer-badge.fx-hacked { background: rgba(3,14,6,0.94); color: #00ff66; border-color: rgba(0,255,102,0.55); box-shadow: 0 0 8px rgba(0,255,102,0.28); }
  .composer-badge.fx-blue-team { background: rgba(7,16,32,0.94); color: #38bdf8; border-color: rgba(56,189,248,0.5); box-shadow: 0 0 8px rgba(56,189,248,0.24); }
  .composer-badge.fx-red-team { background: rgba(22,7,13,0.94); color: #fb7185; border-color: rgba(244,63,94,0.5); box-shadow: 0 0 8px rgba(244,63,94,0.24); }
  @keyframes prevMain { from { background-position-x: 0; } to { background-position-x: calc(var(--prev-w, 128px) * -16); } }
  @keyframes prevMinis { from { background-position-x: 0; } to { background-position-x: calc(var(--prev-mw, 203px) * -16); } }

  /* Subagent Live Tracker */
  .stat-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
  .stat-box {
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--bg);
    padding: 10px 12px;
  }
  .stat-val { font-size: 18px; font-weight: 700; font-family: ui-monospace, monospace; line-height: 1.2; }
  .stat-lbl { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .sub-thread {
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--bg);
    overflow: hidden;
  }
  .sub-thread-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    border-bottom: 1px solid var(--border);
    background: var(--surface-2);
    font-size: 12px;
    font-weight: 600;
  }
  .sub-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border-bottom: 1px solid var(--border);
    font-size: 12px;
  }
  .sub-row:last-child { border-bottom: none; }
  .sub-dot { width: 8px; height: 8px; border-radius: 999px; flex: 0 0 8px; background: #64748b; }
  .sub-dot.running { background: #38bdf8; box-shadow: 0 0 6px rgba(56,189,248,0.7); }
  .sub-dot.waiting, .sub-dot.pending { background: #60a5fa; }
  .sub-dot.completed { background: #22c55e; }
  .sub-dot.failed { background: #f43f5e; }
  .sub-main { flex: 1; min-width: 0; }
  .sub-title { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sub-meta { font-size: 11px; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; margin-top: 2px; }
  .sub-more-btn {
    width: 100%;
    border: none;
    border-top: 1px solid var(--border);
    background: var(--surface);
    color: var(--accent);
    padding: 7px 12px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    text-align: center;
  }
  .sub-more-btn:hover { background: var(--surface-2); }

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
    <button class="nav-btn" data-panel="ticker"><span>Ticker &amp; Quips</span><span class="nav-pill" id="pill-ticker">bar</span></button>
    <button class="nav-btn" data-panel="hyperspace"><span>Hyperspace &amp; FX</span><span class="nav-pill" id="pill-hyper">auto</span></button>
    <button class="nav-btn" data-panel="subagents"><span>Subagents</span><span class="nav-pill" id="pill-subagents">0</span></button>
    <button class="nav-btn" data-panel="scenes"><span>Scenes &amp; Idles</span><span class="nav-pill">16</span></button>
    <button class="nav-btn" data-panel="theme"><span>Theme &amp; FX</span><span class="nav-pill" id="pill-theme">stock</span></button>
    <div class="rail-section">Live Sync</div>
    <button class="nav-btn" data-panel="watcher"><span>Plugin &amp; Watcher</span><span class="nav-pill" id="pill-watcher">off</span></button>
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
        <label class="toggle-label"><input type="checkbox" id="chk-auto-apply" checked /> Live sync to plugin (keeps active T3 theme)</label>
        <button class="btn" id="btn-export">Export Theme JSON</button>
        <button class="btn btn-primary" id="btn-apply">Sync Plugin Live</button>
      </div>
    </header>

    <div class="scroll">
      <div class="container">
        <!-- Live Animated Composer Preview -->
        <section class="stage-card" id="stage-card">
          <div class="stage-bar">
            <div class="stage-pills" id="stage-scenes"></div>
            <div class="stage-pills">
              <button class="chip" id="btn-stage-minis">Subagents: 3</button>
              <button class="chip" id="btn-clear-look">Undress</button>
            </div>
          </div>
          <div class="composer-space">
            <div class="composer-mock" id="composer-mock">
              <span class="composer-badge" id="composer-badge"></span>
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

        <!-- PANEL: TICKER & QUIPS -->
        <section class="panel" id="panel-ticker">
          <div class="section-card">
            <h2 class="section-title">Status Ticker &amp; Live Token Counter (All Themes)</h2>
            <p class="section-desc">Claude-style rotating activity quips plus live input/output or context tokens, available across every T3 Code theme.</p>
            <div class="form-grid">
              <div class="field">
                <label>Enable Ticker</label>
                <label class="toggle-label" style="margin-top:6px;">
                  <input type="checkbox" id="chk-tk-enabled" checked /> Show ticker &amp; tokens in T3 Code
                </label>
              </div>
              <div class="field">
                <label for="sel-tk-placement">Ticker Placement (outside composer)</label>
                <select id="sel-tk-placement">
                  <option value="top-left">Top-left rim above composer (default)</option>
                  <option value="below-bar">Below composer box (left)</option>
                  <option value="floating-hud">Floating bottom-left HUD</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>
              <div class="field">
                <label for="rng-tk-rot">Quip Rotation: <strong id="lbl-tk-rot">4.5s</strong></label>
                <input id="rng-tk-rot" type="range" min="1.5" max="15" step="0.5" value="4.5" />
              </div>
              <div class="field">
                <label>Readouts</label>
                <div style="display:flex;gap:12px;margin-top:6px;flex-wrap:wrap;">
                  <label class="toggle-label"><input type="checkbox" id="chk-tk-tokens" checked /> Tokens in/out</label>
                  <label class="toggle-label"><input type="checkbox" id="chk-tk-elapsed" checked /> Elapsed timer</label>
                </div>
              </div>
            </div>
          </div>

          <div class="section-card">
            <h2 class="section-title">Custom Status Quips</h2>
            <p class="section-desc">Add your own rotating quip entries. Optionally exclude built-in defaults.</p>
            <div style="display:flex;gap:8px;">
              <input class="text-input" id="inp-custom-quip" style="flex:1;" placeholder='Add a quip (e.g. "Megacooking...", "Clauding...")' />
              <button class="btn btn-primary" id="btn-add-quip">Add Entry</button>
            </div>
            <div id="custom-quips-list" style="display:flex;gap:6px;flex-wrap:wrap;"></div>
            <label class="toggle-label">
              <input type="checkbox" id="chk-tk-exclude" /> Exclude default quip entries (use only my custom entries)
            </label>
          </div>
        </section>

        <!-- PANEL: HYPERSPACE & FX -->
        <section class="panel" id="panel-hyperspace">
          <div class="section-card">
            <h2 class="section-title">Purple Hyperspace Ultracode &amp; Workflow Visuals (All Themes)</h2>
            <p class="section-desc">Visualizes Ultracode runs and multi-agent workflows megacooking with animated starfields and live agent-to-agent interaction beams.</p>
            <div class="form-grid">
              <div class="field">
                <label for="sel-hyp-style">Hyperspace Look</label>
                <select id="sel-hyp-style">
                  <option value="backdrop-rail">Full-chat backdrop + slim agent rail (default)</option>
                  <option value="stage">Expandable Hyperspace stage above composer</option>
                  <option value="ribbon">Compact purple warp ribbon on composer rim</option>
                  <option value="off">Off</option>
                </select>
              </div>
              <div class="field">
                <label for="sel-hyp-trigger">Activation Trigger</label>
                <select id="sel-hyp-trigger">
                  <option value="auto">Any 2+ Subagents Too</option>
                  <option value="ultracode-workflow">Ultracode &amp; Workflows Only</option>
                  <option value="always">Always On</option>
                </select>
              </div>
              <div class="field">
                <label for="rng-hyp-op">Glow Opacity: <strong id="lbl-hyp-op">72%</strong></label>
                <input id="rng-hyp-op" type="range" min="0.2" max="1" step="0.05" value="0.72" />
              </div>
              <div class="field">
                <label for="rng-hyp-spd">Warp Speed: <strong id="lbl-hyp-spd">1.0x</strong></label>
                <input id="rng-hyp-spd" type="range" min="0.4" max="2.5" step="0.1" value="1" />
              </div>
            </div>
            <div style="display:flex;gap:16px;flex-wrap:wrap;">
              <label class="toggle-label"><input type="checkbox" id="chk-hyp-links" checked /> Live agent interaction beams &amp; packets</label>
              <label class="toggle-label"><input type="checkbox" id="chk-hyp-motion" /> Also with reduced motion</label>
              <label class="toggle-label"><input type="checkbox" id="chk-hyp-preview" /> Live Megacooking Preview mode</label>
            </div>
          </div>

          <div class="section-card">
            <h2 class="section-title">Extra Animations, Matrix Rain &amp; Interactive FX</h2>
            <div class="form-grid">
              <label class="toggle-label"><input type="checkbox" id="chk-fx-enabled" checked /> Universal Clawd overlay across ALL themes</label>
              <label class="toggle-label"><input type="checkbox" id="chk-fx-planes" checked /> Flying paper planes &amp; data packets</label>
              <label class="toggle-label"><input type="checkbox" id="chk-fx-idlelife" checked /> 27 rotating idles + silly thinks + arrivals</label>
              <label class="toggle-label"><input type="checkbox" id="chk-fx-interact" checked /> Clickable/pettable Clawd + hover status card</label>
              <label class="toggle-label"><input type="checkbox" id="chk-fx-celebrate" checked /> Turn-complete pixel confetti &amp; fireworks</label>
              <label class="toggle-label"><input type="checkbox" id="chk-fx-faces" checked /> Facial expressions that go with the work</label>
              <label class="toggle-label"><input type="checkbox" id="chk-fx-scale" checked /> Live intensity scaling &amp; typing sparks</label>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="sel-fx-rain">Matrix Digital-Rain Backdrop</label>
                <select id="sel-fx-rain">
                  <option value="auto">Auto (on Matrix theme)</option>
                  <option value="on">Always On (all themes)</option>
                  <option value="off">Off</option>
                </select>
              </div>
              <div class="field">
                <label for="rng-fx-rain-op">Matrix Rain Opacity: <strong id="lbl-fx-rain-op">24%</strong></label>
                <input id="rng-fx-rain-op" type="range" min="0.06" max="0.6" step="0.02" value="0.24" />
              </div>
              <div class="field">
                <label>Optional Retro Sound Cues (Off by Default)</label>
                <label class="toggle-label" style="margin-top:6px;">
                  <input type="checkbox" id="chk-fx-sound" /> Enable soft chiptune sound cues
                </label>
              </div>
              <div class="field">
                <label for="rng-fx-vol">Sound Volume: <strong id="lbl-fx-vol">25%</strong></label>
                <input id="rng-fx-vol" type="range" min="0.05" max="1" step="0.05" value="0.25" />
              </div>
            </div>
          </div>
        </section>

        <!-- PANEL: SUBAGENTS & SWARM -->
        <section class="panel" id="panel-subagents">
          <div class="section-card">
            <div class="row-between">
              <div>
                <h2 class="section-title">On-Screen Subagent &amp; Swarm Management (&gt;4)</h2>
                <p class="section-desc">Track active subagents beside Clawd and keep large swarms (5 to 200+ agents) clean and readable on screen.</p>
              </div>
              <div class="tabs" id="sim-sub-btns">
                <button class="chip" data-sim="0">0</button>
                <button class="chip" data-sim="2">2</button>
                <button class="chip" data-sim="4">4</button>
                <button class="chip" data-sim="6">6 (+2)</button>
                <button class="chip" data-sim="12">12 (+8)</button>
                <button class="chip" data-sim="24">24 (+20)</button>
              </div>
            </div>
            <div class="form-grid">
              <div class="field">
                <label for="sel-max-minis">Max Visible Minis on Composer</label>
                <select id="sel-max-minis">
                  <option value="4">4 minis (default, switches to overflow at 5+)</option>
                  <option value="3">3 minis (overflow at 4+)</option>
                  <option value="2">2 minis (overflow at 3+)</option>
                  <option value="1">1 mini (overflow at 2+)</option>
                </select>
              </div>
              <div class="field">
                <label for="sel-overflow">When Subagents Exceed Max (&gt;4)</label>
                <select id="sel-overflow">
                  <option value="swarm">Swarm + Badge (4 minis + laptop riders + Swarm screen + +N pill)</option>
                  <option value="compact">Compact Stack (4 minis + laptop riders + +N pill, keep tool screen)</option>
                  <option value="badge">Badge Only (1 captain mini + ×N count pill)</option>
                </select>
              </div>
              <div class="field">
                <label for="rng-sim-subs">Preview Subagents: <strong id="lbl-sim-subs">3</strong></label>
                <input id="rng-sim-subs" type="range" min="0" max="25" step="1" value="3" />
              </div>
            </div>
            <label class="toggle-label"><input type="checkbox" id="chk-everyone" /> Show every agent in T3 Code, also the ones that agents start (no maximum)</label>
            <label class="toggle-label"><input type="checkbox" id="chk-own" /> Every agent in T3 Code gets hair, clothes and accessories of its own, picked at random</label>
          </div>

          <div class="section-card">
            <div class="row-between">
              <div>
                <h2 class="section-title">Live Subagent Tracker (T3 Code statev2.sqlite)</h2>
                <p class="section-desc" id="sub-display-summary">Scanning active &amp; recent subagents...</p>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <div class="tabs" id="sub-filter-tabs">
                  <button class="chip active" data-sf="active">Active</button>
                  <button class="chip" data-sf="recent">Recent (30m)</button>
                  <button class="chip" data-sf="failed">Failed</button>
                </div>
                <input class="search-input" id="sub-search" type="search" placeholder="Filter subagents..." />
                <button class="btn" id="btn-refresh-subs">Refresh</button>
              </div>
            </div>
            <div class="stat-strip" id="sub-stats">
              <div class="stat-box"><div class="stat-val" id="st-active">0</div><div class="stat-lbl">Active Now</div></div>
              <div class="stat-box"><div class="stat-val" id="st-running">0</div><div class="stat-lbl">Running</div></div>
              <div class="stat-box"><div class="stat-val" id="st-waiting">0</div><div class="stat-lbl">Waiting / Queued</div></div>
              <div class="stat-box"><div class="stat-val" id="st-done">0</div><div class="stat-lbl">Completed (30m)</div></div>
              <div class="stat-box"><div class="stat-val" id="st-failed">0</div><div class="stat-lbl">Failed (30m)</div></div>
            </div>
            <div id="sub-tracker-list" style="display:flex;flex-direction:column;gap:10px;"></div>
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
                  <input type="checkbox" id="chk-show-minis" checked /> Show up to 4 mini Clawds + overflow badge (&gt;4)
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

        <!-- PANEL: LIVE WATCHER & PLUGIN -->
        <section class="panel" id="panel-watcher">
          <div class="section-card">
            <div class="row-between">
              <div>
                <h2 class="section-title"><span class="status-dot" id="plugin-dot"></span> T3 Code plugin</h2>
                <p class="section-desc">Puts Clawd, the ticker, hyperspace and a Busy Clawd settings page in T3 Code, on every theme.</p>
              </div>
            </div>
            <div class="section-desc" id="plugin-readout">Checking the plugin</div>
          </div>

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
  stageSubagents: 3,
  previewMeta: { mainRows: 16, minisRows: 5, minisFrameWidth: 152, swarmRow: 4 },
  previewTimer: null,
  watcher: { running: false, scene: null, minis: 0, activeSubagents: 0, badgeText: '' },
  subFilter: 'active',
  subSearch: '',
  subExpandedThreads: {},
  subSnapshot: null,
};

const QUICK_SCENES = ['idle', 'think', 'command', 'code', 'web', 'team', 'swarm', 'compact', 'shielded', 'done', 'sleep'];
const STAGE_SUB_STEPS = [0, 1, 2, 3, 4, 6, 12, 24];
const PRESET_SWATCHES = {
  default: ['#000000', '#111111', '#346bf1', '#d97757'],
  matrix: ['#000000', '#060f08', '#00ff66', '#d97757'],
  'blue-team': ['#050a14', '#0c1629', '#38bdf8', '#2563eb'],
  'red-team': ['#0a0507', '#150a0f', '#f43f5e', '#e11d48'],
  hacked: ['#030804', '#07140a', '#00ff66', '#16a34a'],
};
const BASE_STAGE_COLORS = {
  't3-code': { bg: '#050507', surface: '#111114', border: '#23232a', muted: '#85858f', accent: '#346bf1' },
  't3-code-light': { bg: '#f8f8fa', surface: '#ffffff', border: '#e4e4e7', muted: '#71717b', accent: '#1b4ed8' },
  matrix: { bg: '#000000', surface: '#060f08', border: '#102d18', muted: '#639b74', accent: '#00e65c' },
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
  const meta = state.previewMeta;
  const minisW = Math.round(((meta.minisFrameWidth * 4) / 3) * factor);
  mock.style.setProperty('--prev-w', Math.round(128 * factor) + 'px');
  mock.style.setProperty('--prev-h', Math.round(64 * factor) + 'px');
  mock.style.setProperty('--prev-mw', minisW + 'px');
  mock.style.setProperty('--prev-rows', String(meta.mainRows || 16));
  mock.style.setProperty('--prev-mrows', String(meta.minisRows || 5));
  mock.classList.remove('pos-left', 'pos-center');
  if (state.config.position === 'left') mock.classList.add('pos-left');
  if (state.config.position === 'center') mock.classList.add('pos-center');

  const count = state.config.showMinis ? Math.max(0, Number(state.stageSubagents) || 0) : 0;
  const overflowMode = state.config.overflowMode || 'swarm';
  const cap = overflowMode === 'badge' ? 1 : Math.max(1, Math.min(4, Number(state.config.maxMinis) || 4));
  const isOverflow = count > cap;
  const mrow = isOverflow
    ? (overflowMode === 'badge' ? 0 : (meta.swarmRow ?? cap))
    : Math.max(0, Math.min(cap - 1, count - 1));

  mock.style.setProperty('--prev-minis', count > 0 ? '1' : '0');
  mock.style.setProperty('--prev-mrow', String(mrow));

  const badgeEl = document.getElementById('composer-badge');
  badgeEl.className = 'composer-badge' + (state.config.fx && state.config.fx !== 'none' ? ' fx-' + state.config.fx : '');
  if (isOverflow) {
    badgeEl.textContent = overflowMode === 'badge' ? '×' + count : '+' + (count - cap) + ' (' + count + ')';
    badgeEl.classList.add('on');
  } else {
    badgeEl.textContent = '';
  }

  const swarmIdx = state.catalog ? state.catalog.scenes.findIndex(s => s.id === 'swarm') : -1;
  if (isOverflow && overflowMode === 'swarm' && swarmIdx >= 0) {
    mock.style.setProperty('--prev-row', String(swarmIdx));
    mock.style.setProperty('--prev-dur', '2200ms');
  } else if (state.catalog && state.catalog.scenes[state.stageScene]) {
    mock.style.setProperty('--prev-row', String(state.stageScene));
    mock.style.setProperty('--prev-dur', state.catalog.scenes[state.stageScene].durationMs + 'ms');
  }

  document.getElementById('btn-stage-minis').textContent =
    'Subagents: ' + (!state.config.showMinis ? 'off' : isOverflow ? count + ' (' + badgeEl.textContent + ')' : count);
  document.getElementById('rng-sim-subs').value = String(state.stageSubagents);
  document.getElementById('lbl-sim-subs').textContent = String(state.stageSubagents);
  document.getElementById('pill-theme').textContent = state.config.base;
}

async function refreshPreview(autoApply) {
  updateStagePalette();
  try {
    const res = await api('/api/preview', state.config);
    state.previewMeta = {
      mainRows: res.mainRows || 16,
      minisRows: res.minisRows || 5,
      minisFrameWidth: res.minisFrameWidth || 152,
      swarmRow: res.swarmRow ?? 4,
    };
    const mock = document.getElementById('composer-mock');
    mock.style.setProperty('--main-url', 'url("data:image/png;base64,' + res.mainBase64 + '")');
    mock.style.setProperty('--minis-url', 'url("data:image/png;base64,' + res.minisBase64 + '")');
    updateStagePalette();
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
    await api('/api/config', state.config);
    if (!silent) toast('Synced Busy Clawd live across all T3 Code themes!');
    else toast('Live synced to plugin (active T3 theme untouched)');
  } catch (err) {
    toast('Sync failed: ' + err.message);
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

function saveLiveConfigOnly() {
  api('/api/config', state.config).catch(() => {});
}

function renderCustomQuips() {
  const list = document.getElementById('custom-quips-list');
  if (!list) return;
  const quips = state.config.ticker?.customQuips || [];
  list.innerHTML = '';
  if (quips.length === 0) {
    list.innerHTML = '<span class="section-desc">No custom entries yet (using built-in defaults).</span>';
    return;
  }
  for (const q of quips) {
    const pill = document.createElement('span');
    pill.className = 'chip active';
    pill.style.display = 'inline-flex';
    pill.style.alignItems = 'center';
    pill.style.gap = '6px';
    pill.innerHTML = '<span>' + escHtml(q) + '</span><span style="cursor:pointer;font-weight:700;">×</span>';
    pill.lastChild.onclick = () => {
      state.config.ticker.customQuips = state.config.ticker.customQuips.filter(x => x !== q);
      renderCustomQuips();
      saveLiveConfigOnly();
    };
    list.appendChild(pill);
  }
}

function updatePluginUi(plugin) {
  document.getElementById('plugin-dot').classList.toggle('on', plugin.installed);
  document.getElementById('plugin-readout').textContent = plugin.installed
    ? 'Installed. It starts together with T3 Code.'
    : 'Not installed. Run: node bin/t3-busy-clawd.mjs install-plugin';
}

function syncFormControls() {
  document.getElementById('sel-computer').value = String(state.config.computer ?? 0);
  document.getElementById('sel-idle').value = state.config.idle ?? 'default';
  document.getElementById('chk-show-minis').checked = Boolean(state.config.showMinis);
  document.getElementById('chk-everyone').checked = Boolean(state.config.subagents.everyone);
  document.getElementById('chk-own').checked = state.config.subagents.outfitMode === 'own';
  document.getElementById('sel-max-minis').value = String(state.config.maxMinis ?? 4);
  document.getElementById('sel-overflow').value = state.config.overflowMode ?? 'swarm';
  document.getElementById('sel-base').value = state.config.base ?? 't3-code';
  document.getElementById('sel-fx').value = state.config.fx ?? 'none';
  document.getElementById('rng-size').value = String(state.config.size ?? 100);
  document.getElementById('lbl-size').textContent = (state.config.size ?? 100) + '%';
  document.getElementById('sel-pos').value = state.config.position ?? 'right';
  document.getElementById('sel-scale').value = String(state.config.scale ?? 2);
  document.getElementById('inp-theme-id').value = state.config.themeId ?? 't3-busy-clawd';
  document.getElementById('inp-theme-name').value = state.config.name ?? 'Busy Clawd';
  document.getElementById('chk-auto-apply').checked = Boolean(state.config.autoApply);

  const tk = state.config.ticker || {};
  document.getElementById('chk-tk-enabled').checked = tk.enabled !== false;
  document.getElementById('sel-tk-placement').value = tk.placement === 'bottom-bar' ? 'below-bar' : (tk.placement || 'top-left');
  document.getElementById('rng-tk-rot').value = String(tk.rotateSec ?? 4.5);
  document.getElementById('lbl-tk-rot').textContent = Number(tk.rotateSec ?? 4.5).toFixed(1) + 's';
  document.getElementById('chk-tk-tokens').checked = tk.showTokens !== false;
  document.getElementById('chk-tk-elapsed').checked = tk.showElapsed !== false;
  document.getElementById('chk-tk-exclude').checked = Boolean(tk.excludeDefaults);
  document.getElementById('pill-ticker').textContent = tk.enabled === false ? 'off' : (tk.placement || 'top-left');
  renderCustomQuips();

  const hyp = state.config.hyperspace || {};
  document.getElementById('sel-hyp-style').value = hyp.style || 'backdrop-rail';
  document.getElementById('sel-hyp-trigger').value = hyp.trigger;
  document.getElementById('rng-hyp-op').value = String(hyp.opacity ?? 0.72);
  document.getElementById('lbl-hyp-op').textContent = Math.round((hyp.opacity ?? 0.72) * 100) + '%';
  document.getElementById('rng-hyp-spd').value = String(hyp.warpSpeed ?? 1);
  document.getElementById('lbl-hyp-spd').textContent = Number(hyp.warpSpeed ?? 1).toFixed(1) + 'x';
  document.getElementById('chk-hyp-links').checked = hyp.showInteractions !== false;
  document.getElementById('chk-hyp-motion').checked = Boolean(hyp.ignoreReducedMotion);
  document.getElementById('chk-hyp-preview').checked = Boolean(hyp.previewMode);
  document.getElementById('pill-hyper').textContent = hyp.style === 'off' ? 'off' : (hyp.previewMode ? 'preview' : (hyp.trigger));

  const fx = state.config.effects || {};
  document.getElementById('chk-fx-enabled').checked = fx.enabled !== false;
  document.getElementById('chk-fx-planes').checked = fx.paperPlanes !== false;
  document.getElementById('chk-fx-idlelife').checked = fx.idleLife !== false;
  document.getElementById('chk-fx-interact').checked = fx.interactive !== false;
  document.getElementById('chk-fx-celebrate').checked = fx.celebrations !== false;
  document.getElementById('chk-fx-faces').checked = fx.faces !== false;
  document.getElementById('chk-fx-scale').checked = fx.intensityScaling !== false;
  document.getElementById('sel-fx-rain').value = fx.matrixRain || 'auto';
  document.getElementById('rng-fx-rain-op').value = String(fx.matrixRainOpacity ?? 0.24);
  document.getElementById('lbl-fx-rain-op').textContent = Math.round((fx.matrixRainOpacity ?? 0.24) * 100) + '%';
  document.getElementById('chk-fx-sound').checked = Boolean(fx.sound);
  document.getElementById('rng-fx-vol').value = String(fx.soundVolume ?? 0.25);
  document.getElementById('lbl-fx-vol').textContent = Math.round((fx.soundVolume ?? 0.25) * 100) + '%';
}

function formatAge(iso) {
  if (!iso) return '';
  const sec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  if (Number.isNaN(sec)) return '';
  if (sec < 60) return sec + 's';
  if (sec < 3600) return Math.floor(sec / 60) + 'm ' + (sec % 60) + 's';
  return Math.floor(sec / 3600) + 'h ' + Math.floor((sec % 3600) / 60) + 'm';
}

function escHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderSubagentTracker() {
  const snap = state.subSnapshot;
  const listEl = document.getElementById('sub-tracker-list');
  if (!snap) return;
  document.getElementById('pill-subagents').textContent = String(snap.activeCount || 0);
  document.getElementById('st-active').textContent = String(snap.activeCount || 0);
  document.getElementById('st-running').textContent = String(snap.counts?.running || 0);
  document.getElementById('st-waiting').textContent = String((snap.counts?.waiting || 0) + (snap.counts?.pending || 0));
  document.getElementById('st-done').textContent = String(snap.counts?.completedRecent || 0);
  document.getElementById('st-failed').textContent = String(snap.counts?.failedRecent || 0);

  const disp = snap.display || {};
  const summaryEl = document.getElementById('sub-display-summary');
  if (!snap.available) {
    summaryEl.textContent = snap.reason || 'T3 Code database unavailable.';
  } else if (snap.activeCount === 0) {
    summaryEl.textContent = 'No active subagents right now. Showing solo Clawd on composer.';
  } else if (disp.isOverflow) {
    summaryEl.textContent =
      'Swarm active (' + snap.activeCount + ' live): capping on-screen squad at ' + disp.visibleMinis +
      ' mini(s) + overflow pill "' + disp.badgeText + '"' + (disp.useSwarmScreen ? ' + Swarm Sentinels monitor.' : '.');
  } else {
    summaryEl.textContent = 'Tracking ' + snap.activeCount + ' active subagent(s) -> showing ' + disp.visibleMinis + ' mini Clawd(s) beside Clawd.';
  }

  listEl.innerHTML = '';
  const q = state.subSearch.trim().toLowerCase();
  const matchSearch = s => !q || (s.title || '').toLowerCase().includes(q) || (s.model || '').toLowerCase().includes(q) || (s.threadTitle || '').toLowerCase().includes(q);
  const cap = Math.max(1, Math.min(4, Number(state.config.maxMinis) || 4));

  const renderRow = s => {
    const meta = [s.status, s.model || s.driver || s.provider, s.remoteLabel ? 'on ' + s.remoteLabel : '', formatAge(s.startedAt || s.updatedAt)].filter(Boolean);
    return '<div class="sub-row">' +
      '<span class="sub-dot ' + escHtml(s.status) + '"></span>' +
      '<div class="sub-main">' +
        '<div class="sub-title">' + escHtml(s.title) + '</div>' +
        '<div class="sub-meta">' + meta.map(m => '<span>' + escHtml(m) + '</span>').join(' · ') + '</div>' +
      '</div>' +
    '</div>';
  };

  if (state.subFilter === 'active') {
    const groups = (snap.activeThreads || [])
      .map(g => ({ ...g, subagents: g.subagents.filter(matchSearch) }))
      .filter(g => g.subagents.length > 0);
    if (groups.length === 0) {
      listEl.innerHTML = '<div class="section-desc" style="padding:8px 2px;">No matching active subagents right now.</div>';
      return;
    }
    for (const g of groups) {
      const box = document.createElement('div');
      box.className = 'sub-thread';
      const expanded = Boolean(state.subExpandedThreads[g.threadId]);
      const shown = expanded ? g.subagents : g.subagents.slice(0, cap);
      const hiddenCount = g.subagents.length - shown.length;
      const overflowTag = g.subagents.length > cap ? ' · overflow +' + (g.subagents.length - cap) : '';
      box.innerHTML =
        '<div class="sub-thread-head"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escHtml(g.title) + '</span>' +
        '<span class="nav-pill">' + g.subagents.length + ' active' + overflowTag + '</span></div>' +
        shown.map(renderRow).join('');
      if (g.subagents.length > cap) {
        const more = document.createElement('button');
        more.className = 'sub-more-btn';
        more.textContent = expanded ? 'Collapse back to top ' + cap : 'Show +' + hiddenCount + ' more active subagents (' + g.subagents.length + ' total)';
        more.onclick = () => {
          state.subExpandedThreads[g.threadId] = !expanded;
          renderSubagentTracker();
        };
        box.appendChild(more);
      }
      listEl.appendChild(box);
    }
    return;
  }

  const pool = (snap.recentSubagents || [])
    .filter(s => (state.subFilter === 'failed' ? s.status === 'failed' : true))
    .filter(matchSearch);
  if (pool.length === 0) {
    listEl.innerHTML = '<div class="section-desc" style="padding:8px 2px;">No matching recent subagents in the last 30 minutes.</div>';
    return;
  }
  const box = document.createElement('div');
  box.className = 'sub-thread';
  box.innerHTML = pool.map(renderRow).join('');
  listEl.appendChild(box);
}

async function fetchSubagents() {
  try {
    state.subSnapshot = await api('/api/subagents');
    renderSubagentTracker();
  } catch {}
}

function updateWatcherUi(w) {
  state.watcher = w;
  document.getElementById('watcher-dot').classList.toggle('on', w.running);
  document.getElementById('pill-watcher').textContent = w.running ? 'live' : 'off';
  document.getElementById('btn-toggle-watcher').textContent = w.running ? 'Stop Watcher' : 'Start Watcher';
  const subTxt = w.activeSubagents > 0
    ? ', active subagents=' + w.activeSubagents + (w.badgeText ? ' (' + w.badgeText + ')' : '')
    : ', subagents=0';
  document.getElementById('watcher-readout').textContent = w.running
    ? 'Live: scene=' + (w.scene || 'idle') + subTxt + ' (theme: ' + (w.themeId || state.config.themeId) + ')'
    : 'Status: Stopped (standalone pure-CSS :has() mode active)';
}

async function init() {
  const [catalog, st] = await Promise.all([api('/api/catalog'), api('/api/state')]);
  state.catalog = catalog;
  state.config = st.config;
  updateWatcherUi(st.watcher);
  updatePluginUi(st.plugin);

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
  fetchSubagents();

  // Navigation rail
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('panel-' + btn.dataset.panel).classList.add('active');
      document.getElementById('page-title').textContent = btn.firstChild.textContent;
      if (btn.dataset.panel === 'subagents') fetchSubagents();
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
    const curIdx = STAGE_SUB_STEPS.indexOf(state.stageSubagents);
    state.stageSubagents = STAGE_SUB_STEPS[(curIdx + 1) % STAGE_SUB_STEPS.length];
    updateStagePalette();
  };
  document.querySelectorAll('#sim-sub-btns .chip').forEach(btn => {
    btn.onclick = () => {
      state.stageSubagents = Number(btn.dataset.sim);
      updateStagePalette();
    };
  });
  document.getElementById('rng-sim-subs').oninput = e => {
    state.stageSubagents = Number(e.target.value);
    updateStagePalette();
  };
  document.getElementById('sel-max-minis').onchange = e => {
    state.config.maxMinis = Number(e.target.value);
    renderSubagentTracker();
    scheduleRefresh(true);
  };
  document.getElementById('sel-overflow').onchange = e => {
    state.config.overflowMode = e.target.value;
    scheduleRefresh(true);
  };
  document.querySelectorAll('#sub-filter-tabs .chip').forEach(btn => {
    btn.onclick = () => {
      state.subFilter = btn.dataset.sf;
      document.querySelectorAll('#sub-filter-tabs .chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      renderSubagentTracker();
    };
  });
  document.getElementById('sub-search').oninput = e => {
    state.subSearch = e.target.value;
    renderSubagentTracker();
  };
  document.getElementById('btn-refresh-subs').onclick = () => fetchSubagents();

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
  document.getElementById('chk-everyone').onchange = e => { state.config.subagents.everyone = e.target.checked; saveLiveConfigOnly(); };
  let modeBefore = 'squad';
  document.getElementById('chk-own').onchange = e => {
    const { outfitMode } = state.config.subagents;
    if (e.target.checked && outfitMode !== 'own') modeBefore = outfitMode;
    state.config.subagents.outfitMode = e.target.checked ? 'own' : modeBefore;
    saveLiveConfigOnly();
  };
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

  // Ticker & Quips handlers (push live to T3 Code via /api/config + SSE)
  document.getElementById('chk-tk-enabled').onchange = e => { state.config.ticker.enabled = e.target.checked; syncFormControls(); saveLiveConfigOnly(); };
  document.getElementById('sel-tk-placement').onchange = e => { state.config.ticker.placement = e.target.value; syncFormControls(); saveLiveConfigOnly(); };
  document.getElementById('rng-tk-rot').oninput = e => { state.config.ticker.rotateSec = Number(e.target.value); document.getElementById('lbl-tk-rot').textContent = Number(e.target.value).toFixed(1) + 's'; };
  document.getElementById('rng-tk-rot').onchange = () => saveLiveConfigOnly();
  document.getElementById('chk-tk-tokens').onchange = e => { state.config.ticker.showTokens = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-tk-elapsed').onchange = e => { state.config.ticker.showElapsed = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-tk-exclude').onchange = e => { state.config.ticker.excludeDefaults = e.target.checked; saveLiveConfigOnly(); };
  const addCustomQuip = () => {
    const inp = document.getElementById('inp-custom-quip');
    const val = inp.value.trim();
    if (!val) return;
    inp.value = '';
    if (!state.config.ticker.customQuips.includes(val)) state.config.ticker.customQuips.unshift(val);
    renderCustomQuips();
    saveLiveConfigOnly();
  };
  document.getElementById('btn-add-quip').onclick = addCustomQuip;
  document.getElementById('inp-custom-quip').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addCustomQuip(); } };

  // Hyperspace & FX handlers
  document.getElementById('sel-hyp-style').onchange = e => { state.config.hyperspace.style = e.target.value; syncFormControls(); saveLiveConfigOnly(); };
  document.getElementById('sel-hyp-trigger').onchange = e => { state.config.hyperspace.trigger = e.target.value; syncFormControls(); saveLiveConfigOnly(); };
  document.getElementById('rng-hyp-op').oninput = e => { state.config.hyperspace.opacity = Number(e.target.value); document.getElementById('lbl-hyp-op').textContent = Math.round(Number(e.target.value) * 100) + '%'; };
  document.getElementById('rng-hyp-op').onchange = () => saveLiveConfigOnly();
  document.getElementById('rng-hyp-spd').oninput = e => { state.config.hyperspace.warpSpeed = Number(e.target.value); document.getElementById('lbl-hyp-spd').textContent = Number(e.target.value).toFixed(1) + 'x'; };
  document.getElementById('rng-hyp-spd').onchange = () => saveLiveConfigOnly();
  document.getElementById('chk-hyp-links').onchange = e => { state.config.hyperspace.showInteractions = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-hyp-motion').onchange = e => { state.config.hyperspace.ignoreReducedMotion = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-hyp-preview').onchange = e => { state.config.hyperspace.previewMode = e.target.checked; syncFormControls(); saveLiveConfigOnly(); };

  document.getElementById('chk-fx-enabled').onchange = e => { state.config.effects.enabled = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-fx-planes').onchange = e => { state.config.effects.paperPlanes = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-fx-idlelife').onchange = e => { state.config.effects.idleLife = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-fx-interact').onchange = e => { state.config.effects.interactive = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-fx-celebrate').onchange = e => { state.config.effects.celebrations = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-fx-faces').onchange = e => { state.config.effects.faces = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('chk-fx-scale').onchange = e => { state.config.effects.intensityScaling = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('sel-fx-rain').onchange = e => { state.config.effects.matrixRain = e.target.value; saveLiveConfigOnly(); };
  document.getElementById('rng-fx-rain-op').oninput = e => { state.config.effects.matrixRainOpacity = Number(e.target.value); document.getElementById('lbl-fx-rain-op').textContent = Math.round(Number(e.target.value) * 100) + '%'; };
  document.getElementById('rng-fx-rain-op').onchange = () => saveLiveConfigOnly();
  document.getElementById('chk-fx-sound').onchange = e => { state.config.effects.sound = e.target.checked; saveLiveConfigOnly(); };
  document.getElementById('rng-fx-vol').oninput = e => { state.config.effects.soundVolume = Number(e.target.value); document.getElementById('lbl-fx-vol').textContent = Math.round(Number(e.target.value) * 100) + '%'; };
  document.getElementById('rng-fx-vol').onchange = () => saveLiveConfigOnly();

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
    try {
      const subPanelOpen = document.getElementById('panel-subagents').classList.contains('active');
      if (subPanelOpen) await fetchSubagents();
      if (state.watcher.running) {
        const st2 = await api('/api/state');
        updateWatcherUi(st2.watcher);
      }
    } catch {}
  }, 2000);
}

init().catch(err => toast('Failed to initialize: ' + err.message));
</script>
</body>
</html>`
}
