# Installation

One command installs the plugin on Linux, macOS and Windows. After that, it operates automatically. It does not need administrator rights.

## Before you start

You must have Git and Node.js 22.13 or later. The project has no other dependencies.

```sh
git clone https://github.com/Moriz82/t3-busy-clawd.git
cd t3-busy-clawd
```

Keep this folder. The plugin loads its files from it.

On macOS, do not put this folder in Desktop, Documents, Downloads, iCloud Drive or on an external disk. macOS does not let the plugin read these places.

## Install the plugin

1. Run this command:

   ```sh
   node bin/t3-busy-clawd.mjs install-plugin
   ```

2. Wait until your agents stop.
3. Close T3 Code.
4. Start T3 Code again.

**Result:** Clawd is on the message box.

If the program cannot find T3 Code, open T3 Code. Then run the command again. For an AppImage, this is always necessary.

The command does three things:

| Item | Function |
| --- | --- |
| `~/.config/t3-busy-clawd/hotload-frontend` | A copy of the T3 Code interface with the plugin in it |
| The **Custom frontend** setting of T3 Code | Tells T3 Code to use this copy |
| A service with the name `t3-busy-clawd-bridge` | Starts the [bridge](How-It-Operates.md) |

The command does not change the program files of T3 Code. After an update of T3 Code, the plugin makes a new copy of the interface automatically.

If you already use a different custom frontend, the command does not replace it.

To see the status, run `node bin/t3-busy-clawd.mjs plugin-status`.

## See Clawd without a restart

Do this if your agents must continue to operate. First, run `install-plugin`.

1. In T3 Code, push `Ctrl+K`. On macOS, push `Cmd+K`.
2. Type `Custom frontend`.
3. Select **Configure...**.
4. Enter the folder path that `install-plugin` shows.

To go back, push `Ctrl+K`. Then select **Custom frontend** and **Restore bundled frontend**.

## How the bridge starts

`install-plugin` uses the function that your system has:

| System | Function | The bridge starts |
| --- | --- | --- |
| Linux with systemd | A user service in `~/.config/systemd/user` | When T3 Code opens |
| Linux without systemd | An entry in `~/.config/autostart` | When you log in |
| macOS | A launch agent in `~/Library/LaunchAgents` | When you log in |
| Windows | An entry in the `Run` key of your user account | When you log in |

On Linux without systemd, your desktop must support autostart entries. If it does not, start `~/.config/t3-busy-clawd/start-bridge.sh` when you log in.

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

3. Start T3 Code again.

If you move the folder, run `install-plugin` again.

If you installed the plugin before version 1.1, run `install-plugin` one time. The old version did not operate in the usual T3 Code app.

## Remove the plugin

1. Close T3 Code.
2. Remove the plugin:

   ```sh
   node bin/t3-busy-clawd.mjs uninstall-plugin
   ```

3. If you installed a theme, remove it:

   ```sh
   node bin/t3-busy-clawd.mjs uninstall
   ```

4. Start T3 Code again.

If T3 Code is open in step 2, push `Ctrl+K`. Then select **Custom frontend** and **Restore bundled frontend**.

The `uninstall` command removes the `t3-busy-clawd` theme. For a different theme, add its name, for example `--id matrix`.

Your settings and sprites stay in `~/.config/t3-busy-clawd`. To remove them, delete this folder.
