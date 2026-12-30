# t3-busy-clawd

A pixel Clawd for [T3 Code](https://t3.codes). He sits on your message box and acts out what your agent is doing.

![Clawd acts out a whole turn](docs/demo.gif)

- **He does the real work.** 37 actions, from reading files to waiting for your approval.
- **Every model has a character.** Claude, Codex, Antigravity and more, or [make your own](https://github.com/Moriz82/t3-busy-clawd/wiki/Make-a-Sprite).
- **Subagents show up as helpers**, each doing its own job.
- **Live ticker** with tokens and time, and **hyperspace** for Ultracode and workflows.
- **Turns evil when a safeguard refuses**, horns and all, and [the chat goes red](https://github.com/Moriz82/t3-busy-clawd/wiki/Actions#a-refusal).
- **Works on every theme** and never changes T3 Code's own files.

## Night Shift

Open [the offline replay](docs/night-shift.html) from disk. Watch a synthetic hour in 30 seconds, switch threads or jump to a failed test. [Controls and local JSON import](docs/NIGHT-SHIFT.md). No plugin required.

## Quick start

You need the T3 Code desktop app and Node.js 22.13 or later, on Linux, macOS or Windows.

```sh
git clone https://github.com/Moriz82/t3-busy-clawd.git
cd t3-busy-clawd
node bin/t3-busy-clawd.mjs install-plugin
```

Restart T3 Code and he is there. From then on he starts with T3 Code and keeps up with its updates by himself. Change anything in **Settings → Busy Clawd**. Agents still running? [See him without a restart](https://github.com/Moriz82/t3-busy-clawd/wiki/Installation#see-clawd-without-a-restart).

## Look

![Hyperspace in T3 Code](docs/hyperspace-ultracode.png)

| Settings | Characters |
| --- | --- |
| ![Settings tab](docs/settings-character.png) | ![All characters](docs/avatars.png) |

## Wiki

**[Read the wiki](https://github.com/Moriz82/t3-busy-clawd/wiki)**: [quick start](https://github.com/Moriz82/t3-busy-clawd/wiki/Quick-Start) · [settings](https://github.com/Moriz82/t3-busy-clawd/wiki/Settings) · [characters](https://github.com/Moriz82/t3-busy-clawd/wiki/Characters) · [themes](https://github.com/Moriz82/t3-busy-clawd/wiki/Themes) · [commands](https://github.com/Moriz82/t3-busy-clawd/wiki/Commands) · [troubleshooting](https://github.com/Moriz82/t3-busy-clawd/wiki/Troubleshooting)

To remove the plugin, run `node bin/t3-busy-clawd.mjs uninstall-plugin`.

## Credits

Pixel art, animations and wardrobe are from [`samyin999/busy-clawd`](https://github.com/samyin999/busy-clawd) (MIT). The code is [MIT](LICENSE) too. Clawd and the Claude logo belong to Anthropic. This is a fan project, not made or supported by Anthropic or T3 / Ping Labs.
