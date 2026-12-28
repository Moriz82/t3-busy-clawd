# Troubleshooting

First, look at the status:

```sh
node bin/t3-busy-clawd.mjs plugin-status
```

## Clawd is not on the message box

| Possible cause | Solution |
| --- | --- |
| T3 Code did not start again after the installation | Close T3 Code fully. Then start it from the application menu. |
| You started T3 Code with a different launcher | Run `~/.local/bin/t3code-nightly`. |
| You moved the `t3-busy-clawd` folder | Run `install-plugin` again. |
| The plugin is off | Open **Settings**, **Busy Clawd**, **Plugin**. Set **Show Busy Clawd** to on. |
| You use the custom frontend and the bridge is off | Run `node bin/t3-busy-clawd.mjs gui --port 4194 --no-open`. |

## Other problems

| Problem | Solution |
| --- | --- |
| There is no **Busy Clawd** item in **Settings** | The plugin is not active. Do the steps in the table above. |
| The settings show "Cannot reach the bridge" | Start T3 Code again. For the custom frontend, start the bridge. |
| Clawd does not show the work of the agent | Make sure that Node.js is 22.13 or later. Then start the bridge again. |
| Hyperspace does not start | It starts only with Ultracode or a workflow. To change this, use **When it appears**. |
| Hyperspace starts too frequently | Set **When it appears** to **Ultracode and workflows**. |
| Hyperspace and Matrix rain do not move | Your system is set to reduce motion. |
| The helpers have no outfits | On the **Subagents** tab, set **Dress every helper** to on. |
| T3 Code looks old after an update | You use the custom frontend. Do [its procedure](Installation.md#install-without-a-restart) again. |
| `install-plugin` cannot find T3 Code | Add `--t3-bin` and the path to T3 Code. |
| "Refusing to overwrite unmanaged file" | A different file has the name of the launcher. Move that file. Then run the command again. |
| Your sprite is not in the list | Run `node bin/t3-busy-clawd.mjs sprite check`. |

## Go back to the default settings

1. Close T3 Code.
2. Move `~/.config/t3-busy-clawd/config.json` to a different folder.
3. Start T3 Code.

## Send a problem report

Open an [issue](https://github.com/Moriz82/t3-busy-clawd/issues). Include this data:

- The version of T3 Code and your operating system
- The output of `plugin-status`
- A screenshot

Before you send a screenshot, make sure that it shows no private data.
