# Themes

The plugin operates with all T3 Code themes. A Busy Clawd theme is not necessary. This project also supplies five themes.

![Matrix, Blue Team, Red Team and Hacked](../themes.png)

The picture shows Matrix, Blue Team, Red Team and Hacked.

| Theme | File | Colors |
| --- | --- | --- |
| Busy Clawd | [`t3-busy-clawd.json`](../../themes/t3-busy-clawd.json) | The default T3 Code colors |
| Matrix | [`matrix.json`](../../themes/matrix.json) | Black and green, with Matrix rain |
| Blue Team | [`blue-team.json`](../../themes/blue-team.json) | Dark blue |
| Red Team | [`red-team.json`](../../themes/red-team.json) | Dark red |
| Hacked | [`hacked.json`](../../themes/hacked.json) | Dark green |

Each theme has a dark version and a light version.

## Install a theme

To install one theme and use it immediately:

```sh
node bin/t3-busy-clawd.mjs install --preset matrix
```

To install all five themes:

```sh
node bin/t3-busy-clawd.mjs install --preset all
```

Then select a theme in **Settings**, **Appearance**.

## Use a theme without the plugin

Each theme file contains a simple Clawd. This Clawd uses only CSS. It shows less than the plugin does:

- It has no ticker, no hyperspace and no settings tab.
- It shows 16 scenes, not all 37 actions.
- It always looks like Clawd, not like the model.

When the plugin is on, you see only the Clawd of the plugin.

To change the simple Clawd, add options to the command:

```sh
node bin/t3-busy-clawd.mjs install --hat crown --clothes tuxedo
```

To put the simple Clawd on a different theme:

```sh
node bin/t3-busy-clawd.mjs install --base grove
```

For all options, read [Commands](Commands.md).

## Get exact data in a theme

CSS cannot see all the data of T3 Code. The `watch` command reads the data and changes the theme:

```sh
node bin/t3-busy-clawd.mjs watch
```

To stop it, push `Ctrl+C`. The plugin does not use this command.
