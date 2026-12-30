# Development

## Before you start

You must have Node.js 22.13 or later. To build the browser files, you must also have [Bun](https://bun.sh). The project has no npm dependencies.

## Commands

| Command | Function |
| --- | --- |
| `npm test` | Does all the tests |
| `npm run bundle-engine` | Builds the browser files |
| `npm run build` | Builds the five theme files |
| `npm run preview` | Makes `docs/preview.html` |

## Make a change

1. Change the source files.
2. If you changed `src/renderer` or `src/avatars`, run `npm run bundle-engine`.
3. Run `npm test`.
4. To see the change, run `install-plugin` again. T3 Code then loads the new files automatically.

Do not change these files manually. The build makes them:

- `src/t3-renderer-plugin.js`
- `src/vendor-engine.mjs`
- `src/vendor-engine-browser.js`

Do not change `vendor/busy-clawd`. It is a copy of the original project.

## Source files

| Path | Contents |
| --- | --- |
| `bin/`, `src/cli.mjs` | The terminal commands |
| `src/plugin-install.mjs` | The installation |
| `src/service.mjs` | The start of the bridge on each system |
| `src/hotload-frontend.mjs` | The interface copy |
| `src/t3-app.mjs` | Finds T3 Code and its **Custom frontend** setting |
| `src/bridge.mjs`, `src/gui.mjs` | The bridge |
| `src/watch.mjs`, `src/classify.mjs` | The T3 Code data and the current action |
| `src/activity.mjs` | The list of actions |
| `src/avatars/` | The characters |
| `src/renderer/` | The plugin in the T3 Code window |
| `src/renderer/settings/` | The settings tab |
| `src/theme.mjs`, `src/palettes.mjs` | The themes |
| `test/` | The tests. `test/real-app.mjs` installs the plugin in the real T3 Code. GitHub runs it on Linux, macOS and Windows. |

## Add a built-in character

1. Add the drawing to a file in `src/avatars/looks`. Use the format from [Make a sprite](Make-a-Sprite.md).
2. Add the character to `ROSTER` in `src/avatars/roster.js`.
3. Run `npm run bundle-engine`.
4. Run `npm test`.

## Add an action

1. Add the action to `src/activity.mjs`.
2. Add its drawing to `src/renderer/action-art.js`.
3. Tell `src/classify.mjs` which tools start the action.
4. Run `npm run bundle-engine`.
5. Run `npm test`.
