# Quick start

This procedure installs the plugin on Linux, macOS and Windows. For more data, read [Installation](Installation.md).

## Before you start

You must have:

- The T3 Code desktop app
- Git
- Node.js 22.13 or later

## Procedure

1. Get the files:

   ```sh
   git clone https://github.com/Moriz82/t3-busy-clawd.git
   cd t3-busy-clawd
   ```

2. Install the plugin:

   ```sh
   node bin/t3-busy-clawd.mjs install-plugin
   ```

3. Wait until your agents stop.
4. Close T3 Code.
5. Start T3 Code again.

**Result:** Clawd is on the message box. From now on, the plugin starts together with T3 Code.

If your agents must continue to operate, do not close T3 Code. Use [the procedure without a restart](Installation.md#see-clawd-without-a-restart).

## Make your first changes

1. In T3 Code, open **Settings**.
2. Select **Busy Clawd**.
3. On the **Character** tab, select an avatar.
4. On the **Outfit** tab, select a hat.

T3 Code shows each change immediately.

![The Character tab](../settings-character.png)

## Next steps

- [Make your own character](Make-a-Sprite.md).
- [Install a color theme](Themes.md).
- [Learn what each action looks like](Actions.md).
