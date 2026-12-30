# Commands

Run each command in the `t3-busy-clawd` folder:

```sh
node bin/t3-busy-clawd.mjs <command> [options]
```

To see the help text, use `--help`.

## Plugin

| Command | Function |
| --- | --- |
| `install-plugin` | Installs the plugin. It then starts together with T3 Code. |
| `uninstall-plugin` | Removes the plugin |
| `plugin-status` | Shows if the plugin is installed and on |
| `prepare-hotload` | Only makes the folder for the **Custom frontend** function |
| `bridge` | Starts the bridge until T3 Code closes. The service uses this command. |
| `gui` | Starts the bridge and a settings page in the browser |

| Option | Commands | Function |
| --- | --- | --- |
| `--asar <path>` | `install-plugin`, `prepare-hotload` | The path to `app.asar` of T3 Code |
| `--out <path>` | `prepare-hotload` | The folder for the files |
| `--port <number>` | `gui`, `bridge`, `prepare-hotload` | The port of the bridge. The default is 4193 for `gui` and 4194 for the others. |
| `--no-open` | `gui` | Does not open the browser |

## Sprites

| Command | Function |
| --- | --- |
| `sprite new <name>` | Makes a sprite. Add `--sheet` for a PNG sprite. |
| `sprite check [name]` | Finds errors in one sprite or in all sprites |
| `sprite list` | Shows all characters |
| `sprite preview <name>` | Makes a picture of a character. Use `--out <file>` to set the file name. |

## Themes

| Command | Function |
| --- | --- |
| `install` | Makes a theme and installs it in T3 Code |
| `uninstall` | Sets the default T3 Code theme and removes the theme file |
| `build` | Makes a theme file and does not install it |
| `preview` | Makes an HTML page that shows the theme |
| `wardrobe` | Shows the names of all hats, clothes, accessories and other options |
| `watch` | Gives exact data to a theme. Refer to [Themes](Themes.md#get-exact-data-in-a-theme). |

These options are for `install`, `build` and `preview`:

| Option | Function | Default |
| --- | --- | --- |
| `--preset <name>` | `default`, `blue-team`, `red-team`, `hacked`, `matrix` or `all` | None |
| `--id <name>` | The ID of the theme | `t3-busy-clawd` |
| `--name <text>` | The name that T3 Code shows | `Busy Clawd` |
| `--base <theme>` | The colors: a theme name or a JSON file | `t3-code` |
| `--crew <name>` | An outfit set for Clawd and the helpers | None |
| `--hat`, `--clothes`, `--accessory` | One item of the outfit | None |
| `--fx <name>` | `none`, `blue-team`, `red-team` or `hacked` | `none` |
| `--idle <name>` | The movement when there is no work | `default` |
| `--computer <0-4>` | The computer | `0` |
| `--size <50-200>` | The size in percent | `100` |
| `--position <side>` | `left`, `center` or `right` | `right` |
| `--scale <1-2>` | The detail of the pictures | `2` |
| `--max-minis <1-4>` | The maximum number of helpers | `4` |
| `--overflow <mode>` | `swarm`, `compact` or `badge` | `swarm` |
| `--no-minis` | Shows no helpers | Off |
| `--color-only` | Makes a theme with colors only (`install`) | Off |
| `--no-activate` | Installs the theme and does not select it (`install`) | Off |
| `--out <path>` | The output file (`build`, `preview`) | None |

These options are for `watch`:

| Option | Function | Default |
| --- | --- | --- |
| `--interval <ms>` | The time between two checks | `450` |
| `--sleep-after <seconds>` | The time before Clawd sleeps. `0` stops this function. | `300` |
| `--no-usage` | Does not read the usage limits | Off |
| `--quiet` | Shows no messages | Off |

## Data

| Command | Function |
| --- | --- |
| `subagents` | Shows the active subagents |

If T3 Code keeps its data in a different folder, add `--base-dir <path>`. You can use this option with `install-plugin`, `uninstall-plugin`, `plugin-status`, `bridge`, `gui`, `install`, `uninstall`, `subagents` and `watch`.

For JSON output, add `--json`. You can use this option with `subagents`, `wardrobe`, `sprite list` and the commands for the plugin.
