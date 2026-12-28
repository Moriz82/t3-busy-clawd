# t3-busy-clawd

A pixel Clawd for [T3 Code](https://t3.codes). He sits on your message box and acts out what your agent is doing.

![Clawd acts out a whole turn](docs/demo.gif)

- **He does the real work.** 37 actions, from reading files to waiting for your approval.
- **Every model has a character.** Claude, Codex, Antigravity and more, or [make your own](docs/wiki/Make-a-Sprite.md).
- **Subagents show up as helpers**, each doing its own job.
- **Live ticker** with tokens and time, and **hyperspace** for Ultracode and workflows.
- **Turns evil when a safeguard refuses**, horns and all, and [the chat goes red](docs/wiki/Actions.md#a-refusal).
- **Works on every theme** and never changes T3 Code's own files.

## Quick start

You need the T3 Code desktop app and Node.js 22.13 or later.

```sh
git clone https://github.com/Moriz82/t3-busy-clawd.git
cd t3-busy-clawd
node bin/t3-busy-clawd.mjs install-plugin
```

Restart T3 Code, then open **Settings → Busy Clawd** to change anything. Agents still running? [Install without a restart](docs/wiki/Installation.md#install-without-a-restart).

## Look

![Hyperspace in T3 Code](docs/hyperspace-ultracode.png)

| Settings | Characters |
| --- | --- |
| ![Settings tab](docs/settings-character.png) | ![All characters](docs/avatars.png) |

## Wiki

**[Read the wiki](docs/wiki/Home.md)**: [quick start](docs/wiki/Quick-Start.md) · [settings](docs/wiki/Settings.md) · [characters](docs/wiki/Characters.md) · [themes](docs/wiki/Themes.md) · [commands](docs/wiki/Commands.md) · [troubleshooting](docs/wiki/Troubleshooting.md)

To remove the plugin, run `node bin/t3-busy-clawd.mjs uninstall-plugin`.

## Credits

Pixel art, animations and wardrobe are from [`samyin999/busy-clawd`](https://github.com/samyin999/busy-clawd) (MIT). The code is [MIT](LICENSE) too. Clawd and the Claude logo belong to Anthropic. This is a fan project, not made or supported by Anthropic or T3 / Ping Labs.
