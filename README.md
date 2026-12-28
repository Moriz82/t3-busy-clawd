# t3-busy-clawd

A small pixel-art Clawd perched on T3 Code's message box who acts out what your agent is doing, built natively on T3 Code's theme system. Nothing else about how T3 Code looks changes.

Adapted from [`samyin999/busy-clawd`](https://github.com/samyin999/busy-clawd) (MIT) for [T3 Code](https://t3.codes).

![t3-busy-clawd demo](docs/demo.gif)

> Fan-made. Not made, endorsed, or supported by Anthropic or T3 / Ping Labs. Clawd and the Claude logo belong to Anthropic.

## Why a native theme (and not a fork)?

T3 Code does not have a Claude-Code-style runtime UI plugin API, so patching `app.asar` breaks on every nightly update. Instead, T3 Code has a first-class **Environment Theme System** (`~/.t3/userdata/themes/<id>.json`, `t3 theme set`, and live `CSSStyleSheet.replaceSync()` hot reload).

`t3-busy-clawd` compiles authentic pixel-art sprite sheets directly from `samyin999/busy-clawd`'s MIT rendering engine into a single portable T3 Code theme JSON file:

- **One file, zero fork, zero app patching** — works on T3 Code Desktop (Linux, macOS, Windows) and Web, and survives updates.
- **Preserves stock T3 Code colors** in both Dark and Light mode, **or ships with full Cyber Themes** (`blue-team`, `red-team`, `hacked`) and merges onto any custom theme via `--base`.
- **Real-time pure-CSS `:has()` activity & subagent tracking** — reacts directly to T3 Code's live timeline, composer, and right-hand Subagents panel with no background process needed, showing 1-4 helper minis and automatic swarm overflow management (`5+`) via tiny laptop riders, an animated Swarm Sentinels monitor, and a compact `+N` overflow badge.
- **Full `busy-clawd` wardrobe + 18 custom Cyber items** — dress Clawd and his 5 helper minis using **65 hats, 61 clothes, 44 accessories, 26 crews (including Blue Team SOC, Red Team Ops, and Hacked / Root Shell), 27 idle antics, and 5 computers**.
- **Built-in GUI Settings, Wardrobe & Live Subagents Tracker (`t3-busy-clawd gui`)** — T3-Code-styled local settings UI with visual pixel-art grids, live animated composer stage with 0-25 subagent simulator, live SQLite subagent tracker (with top-4 + expandable `+N more` drawers), favorites, live watcher toggle, and 1-click hot-reload straight into T3 Code (works in your browser or right inside T3 Code's side-panel Browser tab).
- **Optional live companion (`t3-busy-clawd watch`)** — watches local `statev2.sqlite` (read-only, indexed ~4.5 ms queries) and `t3 usage limits` for exact tool classification, exact active subagent counts across nested child threads (even 50-200+ agents), exact `+N (total)` overflow badges, turn-complete celebrations, idle napping, and out-of-usage sleep mode.

## Included themes

![Cyber themes showcase](docs/cyber-themes.png)

| Theme | File | Install command | Look |
| --- | --- | --- | --- |
| **Busy Clawd** | [`themes/t3-busy-clawd.json`](themes/t3-busy-clawd.json) | `t3 theme set themes/t3-busy-clawd.json` | Stock T3 Code Dark & Light + classic Clawd |
| **Busy Clawd: Blue Team** | [`themes/blue-team.json`](themes/blue-team.json) | `t3 theme set themes/blue-team.json` | Deep SOC midnight-navy & electric cyan + SOC headset Clawd & analyst minis |
| **Busy Clawd: Red Team** | [`themes/red-team.json`](themes/red-team.json) | `t3 theme set themes/red-team.json` | Stealth obsidian-crimson & scarlet + operator shades Clawd & red-team minis |
| **Busy Clawd: Hacked** | [`themes/hacked.json`](themes/hacked.json) | `t3 theme set themes/hacked.json` | Breached phosphor-green CRT scanlines + matrix-green skeleton Clawd with pixel-glitch frames |

All four themes include both Dark and Light variants.

## Quick install

### Option 1: Single-file install (no Node required)

1. Download any JSON from [`themes/`](themes/) (`t3-busy-clawd.json`, `blue-team.json`, `red-team.json`, or `hacked.json`).
2. Install via CLI:
   ```sh
   t3 theme set themes/t3-busy-clawd.json
   # or:
   t3 theme set themes/blue-team.json
   t3 theme set themes/red-team.json
   t3 theme set themes/hacked.json
   ```
   **Or in the T3 Code app:** open **Settings -> Appearance -> Add a theme**, drop the JSON file in, and pick the theme.

### Option 2: Clone and install with the Wardrobe CLI (Node.js >= 18, zero npm dependencies)

```sh
git clone https://github.com/Moriz82/t3-busy-clawd.git
cd t3-busy-clawd

# Install all 4 themes into T3 Code's Appearance picker at once
node bin/t3-busy-clawd.mjs install --preset all

# Or install and activate one directly
node bin/t3-busy-clawd.mjs install --preset blue-team
node bin/t3-busy-clawd.mjs install --preset red-team
node bin/t3-busy-clawd.mjs install --preset hacked
```

## What Clawd acts out

All 16 scenes are baked at sharp 2x half-pixel precision from `samyin999/busy-clawd`:

| Scene | Triggered in T3 Code |
| --- | --- |
| **Idle** | Standing on the message box, blinking and looking around (or your chosen `--idle` antic) |
| **Thinking** | Active turn / `[data-timeline-row-kind="thinking"]` / reasoning |
| **Running command** | Active terminal / shell execution |
| **Editing code** | Active file edit / write |
| **Reading & searching** | Active file read, grep, glob, or code search |
| **Browsing web** | Active web search or browser fetch |
| **Writing reply** | Streaming assistant response (`[data-streaming]`) |
| **Computer use** | Active browser/desktop computer-use tool |
| **Subagents (1-4 minis)** | 1 to 4 active subagents tracked from the timeline & right-hand Subagents panel appear beside Clawd |
| **Swarm (>4 subagents)** | 5+ active subagents cap the squad at 4 minis + tiny laptop riders, switch Clawd's screen to the orbiting Swarm Sentinels monitor, and show a compact `+N` overflow badge |
| **Compacting context** | Active context compaction / worktree setup (`.live-activity-focus`) |
| **Waiting for approval** | Shield up while an approval, question, secret card, or subagent attention prompt waits for you |
| **Error / retrying** | Failed live tool call |
| **Planning (blueprint)** | Active todo / planning tool |
| **Celebrating done** | Hops twice when a turn finishes (`watch` mode) |
| **Sleeping / out of usage** | Nightcap + floating Zzzs after idle timeout or when limits reach 0% (`watch` mode) |

## Subagent Tracking & Managing Large Swarms (>4)

![Subagent tracking and large swarm management](docs/subagents-swarm.png)

`t3-busy-clawd` tracks active subagents across **both** T3 Code's inline timeline (`[data-v2-item-type="subagent"]`) and the right-hand Subagents panel (`[data-testid="thread-subagents-panel"]`), plus nested child threads via `statev2.sqlite` in `watch` and GUI modes:

- **1 to 4 active subagents:** 1, 2, 3, or 4 animated mini Clawds appear beside Clawd wearing their configured crew/custom wardrobe.
- **More than 4 active subagents (5 to 200+):** Three configurable overflow modes (`--overflow swarm|compact|badge`, `--max-minis 1-4`):
  - **`swarm` (default):** Caps visible width at 4 minis (so narrow and split panes never overflow), adds tiny quarter-size Clawd riders perched on top of the minis' laptops, switches Clawd's monitor to the upstream Matrix-Sentinel Swarm animation, and displays a compact `+N` badge pill (`+1` .. `+8+` in pure CSS, exact `+5 (9)` / `+20 (24)` in `watch` mode).
  - **`compact`:** Caps at 4 minis + tiny laptop riders + `+N` badge pill while keeping Clawd on his active foreground tool scene.
  - **`badge`:** Shows 1 captain mini + `×N` badge pill for ultra-minimal screens.
- **Side-chat panes** automatically scale down (`78%`) so Clawd, minis, and the overflow badge never clip.
- **CLI & GUI inspector:** Run `node bin/t3-busy-clawd.mjs subagents` or open the **Subagents** tab in `t3-busy-clawd gui` to monitor active & recent subagents grouped by thread with top-4 + expandable `+N more` drawers.

```sh
# Customize overflow threshold and mode
node bin/t3-busy-clawd.mjs install --max-minis 4 --overflow swarm
node bin/t3-busy-clawd.mjs install --overflow compact
node bin/t3-busy-clawd.mjs install --overflow badge

# Inspect live active subagents from CLI
node bin/t3-busy-clawd.mjs subagents
```

## GUI Settings & Wardrobe Menu

T3 Code's native theme system injects CSS only (not custom React Settings tabs), so `t3-busy-clawd` includes a matching T3-Code-styled local Settings & Wardrobe GUI that hot-reloads T3 Code live on every change:

```sh
node bin/t3-busy-clawd.mjs gui
```

Open `http://127.0.0.1:4193` in your browser or directly inside **T3 Code's built-in side-panel Browser** to keep it docked as a settings tab beside your threads.

![Busy Clawd Settings GUI](docs/gui.png)

- **Wardrobe tab:** Visual pixel-art thumbnails for all 26 crews, 65 hats, 61 clothes, 44 accessories, and saved favorites. Filter by `Cyber`, `Blue Team`, `Red Team`, or `Hacked`, search by name, and dress Clawd or each of `Mini 1` through `Mini 5` individually.
- **Subagents tab:** Configure `Max Visible Minis (1-4)` and `>4 Overflow Mode` (`Swarm + Badge`, `Compact Stack`, or `Badge Only`), test `0-25` subagents live on the pinned composer stage, and monitor active & recent subagents from `statev2.sqlite` grouped by thread with top-4 + expandable `+N more` drawers.
- **Scenes & Idles tab:** Test all 16 animations live on the composer stage, choose any of the 27 idle antics, and switch between all 5 computer styles.
- **Theme & FX tab:** Switch presets or base themes, toggle sprite FX (`blue-team`, `red-team`, `hacked`), adjust size (`60%-175%`), position (`left`/`center`/`right`), and export standalone JSONs.
- **Live Watcher tab:** Start/stop the optional `statev2.sqlite` live companion directly from the GUI.

## Cyber Wardrobe (Blue Team, Red Team & Hacked)

18 hand-drawn pixel-art security items registered directly into the `busy-clawd` engine — mix and match them on Clawd and all 5 helper minis on **any** T3 Code theme (stock, Blue Team, Red Team, Hacked, Grove, or custom):

![Custom Cyber Wardrobe](docs/cyber-wardrobe.png)

```sh
# Mix cyber wardrobe items onto stock T3 Code
node bin/t3-busy-clawd.mjs install --hat socHeadset --clothes blueVest --accessory blueVisor
node bin/t3-busy-clawd.mjs install --hat redHood --clothes redHoodie --accessory balaclava
node bin/t3-busy-clawd.mjs install --hat glitchHood --clothes matrixCoat --accessory hackedMask

# Or wear full cyber crews (Clawd + all 5 minis)
node bin/t3-busy-clawd.mjs install --crew blueTeam
node bin/t3-busy-clawd.mjs install --crew redTeam
node bin/t3-busy-clawd.mjs install --crew hacked
```

## Wardrobe and customization

![Wardrobe and crews](docs/wardrobe.png)

List every available crew, hat, garment, accessory, idle antic, and computer:

```sh
node bin/t3-busy-clawd.mjs wardrobe
```

Dress Clawd and hot-reload T3 Code immediately:

```sh
# Use a full crew preset (dresses Clawd + all helper minis)
node bin/t3-busy-clawd.mjs install --crew wizards

# Mix and match individual slots + computer style + display size
node bin/t3-busy-clawd.mjs install --hat crown --clothes tuxedo --accessory monocleGlass --computer 1 --size 110

# Pick an idle antic (coffee, wave, butterfly, moonwalk, book, ball, bubble, music, ...)
node bin/t3-busy-clawd.mjs install --idle coffee

# Combine Busy Clawd with another built-in or custom T3 Code theme (e.g. grove or t3-clawd.json)
node bin/t3-busy-clawd.mjs install --base grove
node bin/t3-busy-clawd.mjs install --base ./path/to/your-theme.json --name "My Theme + Clawd"
```

Preview your customized Clawd in a standalone HTML page:

```sh
node bin/t3-busy-clawd.mjs preview --crew pirates --out /tmp/preview.html
```

## Optional live companion watcher

For features pure CSS cannot observe (exact dynamic MCP tool names, exact active subagent count, turn-complete cheer hops, idle nap timer, and `t3 usage limits` out-of-usage sleep), run:

```sh
node bin/t3-busy-clawd.mjs watch
```

- Opens `~/.t3/userdata/statev2.sqlite` **read-only** using indexed queries (< 10 ms).
- Atomically updates only the live override block at the end of `~/.t3/userdata/themes/t3-busy-clawd.json`, which T3 Code Server hot-pushes via `CSSStyleSheet.replaceSync()`.
- Stopping the watcher (`Ctrl+C`) restores the theme cleanly to standalone pure-CSS mode.

## Removing

```sh
t3 theme set t3-code
```

Or with the CLI (reverts to stock and deletes the theme JSON):

```sh
node bin/t3-busy-clawd.mjs uninstall
```

## Development

```sh
# Run tests
npm test

# Rebuild the prebuilt theme JSON and interactive HTML preview
npm run build
npm run preview
```

## Credits & license

- Pixel art, animations, scenes, wardrobe, and crews: [`samyin999/busy-clawd`](https://github.com/samyin999/busy-clawd) (MIT, Copyright (c) 2026 samyin999), vendored under [`vendor/busy-clawd/`](vendor/busy-clawd/).
- Code license: [MIT](LICENSE). That does not cover the Clawd character or Claude logo, which belong to Anthropic.
