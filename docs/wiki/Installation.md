# Installation

There are three methods. Use only one of them to load the plugin.

| Method | Use it when | T3 Code restart |
| --- | --- | --- |
| [Startup hook](#install-the-startup-hook) | T3 Code must load the plugin each time it starts | Yes |
| [Custom frontend](#install-without-a-restart) | Your agents must continue to operate | No |
| [Theme only](#install-only-a-theme) | The plugin is not necessary | No |

The author did the tests on Linux. The program also looks for T3 Code in the usual macOS folders. On Windows, you must give the path to T3 Code.

## Before you start

You must have Git and Node.js 22.13 or later. The project has no other dependencies.

```sh
git clone https://github.com/Moriz82/t3-busy-clawd.git
cd t3-busy-clawd
```

Keep this folder. The plugin loads its files from it.

## Install the startup hook

1. Install the hook:

   ```sh
   node bin/t3-busy-clawd.mjs install-plugin
   ```

2. Wait until your agents stop.
3. Close T3 Code.
4. Start T3 Code again:
   - On Linux, use the application menu.
   - On macOS, run `~/.local/bin/t3code-nightly`.

The command writes these files:

| File | Function |
| --- | --- |
| `~/.local/bin/t3code-nightly` | Starts T3 Code with the plugin |
| `~/.local/share/applications/t3code.desktop` | Puts this launcher in the application menu (Linux only) |

The command does not change the files of T3 Code. Thus the plugin stays installed after an update of T3 Code.

If the program cannot find T3 Code, give the path:

```sh
node bin/t3-busy-clawd.mjs install-plugin --t3-bin /path/to/t3code
```

To see the status of the hook, run `node bin/t3-busy-clawd.mjs plugin-status`.

### Start T3 Code one time with the plugin

This command installs no files:

```sh
node bin/t3-busy-clawd.mjs launch
```

On Windows, add `--t3-bin` and the path to T3 Code.

## Install without a restart

This method uses the **Custom frontend** function of T3 Code. Your agents continue to operate.

1. Prepare the files:

   ```sh
   node bin/t3-busy-clawd.mjs prepare-hotload
   ```

2. Make a note of the folder path that the command shows.
3. Start the bridge. Do not close this terminal:

   ```sh
   node bin/t3-busy-clawd.mjs gui --port 4194 --no-open
   ```

4. In T3 Code, push `Ctrl+K`.
5. Type `Custom frontend`.
6. Select **Configure...**.
7. Enter the folder path from step 2.

**Result:** Clawd is on the message box.

To go back, push `Ctrl+K`. Then select **Custom frontend** and **Restore bundled frontend**.

**Caution:** The folder contains a copy of the T3 Code interface. After each update of T3 Code, do steps 1 to 7 again. If you do not, T3 Code uses the old interface.

## Install only a theme

A theme has a simple Clawd in it. It has no ticker, no hyperspace and no settings tab.

1. Download a file from the [`themes`](../../themes) folder.
2. In T3 Code, open **Settings**, then **Appearance**.
3. Select **Add a theme**.
4. Select the file.

For more data, read [Themes](Themes.md).

## Update the plugin

1. Open a terminal in the `t3-busy-clawd` folder.
2. Get the new files:

   ```sh
   git pull
   ```

3. If you use the startup hook, start T3 Code again.
4. If you use the custom frontend, do [that procedure](#install-without-a-restart) again.

If you move the folder, run `install-plugin` again.

## Remove the plugin

1. Remove the startup hook:

   ```sh
   node bin/t3-busy-clawd.mjs uninstall-plugin
   ```

2. If you installed a theme, remove it:

   ```sh
   node bin/t3-busy-clawd.mjs uninstall
   ```

3. Start T3 Code again.

The `uninstall` command removes the `t3-busy-clawd` theme. For a different theme, add its name, for example `--id matrix`.

Your settings and sprites stay in `~/.config/t3-busy-clawd`. To remove them, delete this folder.
